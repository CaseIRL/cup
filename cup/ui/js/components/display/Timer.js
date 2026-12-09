/*
    Notes:
    Timer and countdown display for timed actions, cooldowns, and circular progress.
    `variant`: 'bar' (default) or 'ring' (SVG circular progress).
    `mode`: 'countdown' (default) or 'countup'.

    Example:
    { type = 'timer', id = 'lockpick_cd', label = 'Lockpick', duration = 30, variant = 'ring', auto_start = true, action = 'dev_value' }
*/

import { Component } from '../../core/Component.js';

const SVG_NS = 'http://www.w3.org/2000/svg';
const RING_RADIUS = 18;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

function format_time(sec) {
    const total = Math.max(0, Math.ceil(sec));
    const mins = Math.floor(total / 60);
    const rem = total % 60;
    if (mins > 0) {
        return `${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
    }
    return `${rem}s`;
}

export class Timer extends Component {
    constructor(d = {}) {
        super({ ...d, type: 'timer' });

        this.duration = Math.max(1, Number(d.duration) || 10);
        this.mode = d.mode === 'countup' ? 'countup' : 'countdown';
        this.variant = d.variant === 'ring' ? 'ring' : 'bar';
        this.remaining = this.mode === 'countup' ? 0 : this.duration;
        this.elapsed = 0;
        this.running = false;
        this._raf = null;
        this._last_ts = null;

        this.$label = $('<span class="c_timer_label"></span>');
        this.$time = $('<span class="c_timer_time"></span>');
        const $top = $('<div class="c_timer_top"></div>').append(this.$label, this.$time);

        this.$bar_track = $('<div class="c_timer_track"></div>');
        this.$bar_fill = $('<div class="c_timer_fill"></div>');
        this.$bar_track.append(this.$bar_fill);

        this.$ring_wrap = $('<div class="c_timer_ring_wrap"></div>');
        const svg = document.createElementNS(SVG_NS, 'svg');
        svg.setAttribute('class', 'c_timer_ring');
        svg.setAttribute('viewBox', '0 0 44 44');

        const bg_circle = document.createElementNS(SVG_NS, 'circle');
        bg_circle.setAttribute('class', 'c_timer_ring_bg');
        bg_circle.setAttribute('cx', '22');
        bg_circle.setAttribute('cy', '22');
        bg_circle.setAttribute('r', String(RING_RADIUS));

        const fg_circle = document.createElementNS(SVG_NS, 'circle');
        fg_circle.setAttribute('class', 'c_timer_ring_fg');
        fg_circle.setAttribute('cx', '22');
        fg_circle.setAttribute('cy', '22');
        fg_circle.setAttribute('r', String(RING_RADIUS));
        fg_circle.setAttribute('stroke-dasharray', String(RING_CIRCUMFERENCE));
        fg_circle.setAttribute('stroke-dashoffset', '0');

        svg.appendChild(bg_circle);
        svg.appendChild(fg_circle);
        this._ring_fg = fg_circle;
        this.$ring_wrap.append(svg);

        this.$visual = $('<div class="c_timer_visual"></div>').append(this.$bar_track, this.$ring_wrap);
        this.$el = $('<div class="c_timer"></div>').append($top, this.$visual);

        this.ready(d);
        this.configure(d);
        this.render();

        if (d.auto_start) {
            this.start();
        }
    }

    configure(d) {
        if ('label' in d) {
            const text = d.label || '';
            this.$label.text(text).toggle(!!text);
        }
        if ('mode' in d) {
            this.mode = d.mode === 'countup' ? 'countup' : 'countdown';
        }
        if ('variant' in d) {
            this.variant = d.variant === 'ring' ? 'ring' : 'bar';
            this.$el.toggleClass('is_ring', this.variant === 'ring');
            this.$el.toggleClass('is_bar', this.variant === 'bar');
        }
        if ('duration' in d) {
            this.duration = Math.max(0.1, Number(d.duration) || 10);
            if (!('remaining' in d) && !('elapsed' in d)) {
                this.elapsed = 0;
                this.remaining = this.mode === 'countup' ? 0 : this.duration;
            }
        }
        if ('remaining' in d) {
            this.remaining = Math.max(0, Math.min(this.duration, Number(d.remaining) || 0));
            this.elapsed = Math.max(0, this.duration - this.remaining);
        } else if ('elapsed' in d) {
            this.elapsed = Math.max(0, Math.min(this.duration, Number(d.elapsed) || 0));
            this.remaining = Math.max(0, this.duration - this.elapsed);
        }
    }

    get_progress() {
        if (this.duration <= 0) return 0;
        if (this.mode === 'countup') {
            return Math.max(0, Math.min(1, this.elapsed / this.duration));
        }
        return Math.max(0, Math.min(1, this.remaining / this.duration));
    }

    render() {
        const ratio = this.get_progress();
        const pct = (ratio * 100).toFixed(2);
        const shownSec = this.mode === 'countup' ? this.elapsed : this.remaining;

        this.$time.text(format_time(shownSec));
        this.$bar_fill.css('width', `${pct}%`);

        if (this._ring_fg) {
            const offset = RING_CIRCUMFERENCE * (1 - ratio);
            this._ring_fg.setAttribute('stroke-dashoffset', String(offset));
        }
    }

    _tick = (ts) => {
        if (!this.running) return;
        if (this._last_ts === null) this._last_ts = ts;

        const dt = Math.max(0, (ts - this._last_ts) / 1000);
        this._last_ts = ts;

        if (this.mode === 'countup') {
            this.elapsed = Math.min(this.duration, this.elapsed + dt);
            this.remaining = Math.max(0, this.duration - this.elapsed);
            this.render();

            if (this.elapsed >= this.duration) {
                this.running = false;
                this._last_ts = null;
                this.trigger('action', { elapsed: this.elapsed, remaining: 0, state: 'complete' });
                return;
            }
        } else {
            this.remaining = Math.max(0, this.remaining - dt);
            this.elapsed = Math.min(this.duration, this.duration - this.remaining);
            this.render();

            if (this.remaining <= 0) {
                this.running = false;
                this._last_ts = null;
                this.trigger('action', { elapsed: this.elapsed, remaining: 0, state: 'complete' });
                return;
            }
        }

        this._raf = requestAnimationFrame(this._tick);
    };

    start() {
        if (this.running) return;
        if (this.mode === 'countdown' && this.remaining <= 0) {
            this.remaining = this.duration;
            this.elapsed = 0;
        } else if (this.mode === 'countup' && this.elapsed >= this.duration) {
            this.elapsed = 0;
            this.remaining = this.duration;
        }
        this.running = true;
        this._last_ts = null;
        this._raf = requestAnimationFrame(this._tick);
    }

    pause() {
        this.running = false;
        this._last_ts = null;
        if (this._raf !== null) {
            cancelAnimationFrame(this._raf);
            this._raf = null;
        }
    }

    reset() {
        this.pause();
        this.elapsed = 0;
        this.remaining = this.mode === 'countup' ? 0 : this.duration;
        this.render();
    }

    update(data = {}) {
        super.update(data);
        this.configure(data);
        this.render();
        if ('running' in data) {
            if (data.running) this.start();
            else this.pause();
        }
    }

    destroy() {
        this.pause();
        super.destroy();
    }
}