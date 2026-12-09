/*
    Notes:
    Previous / next page controls with a page indicator.
    Pass total_pages directly, or pass total + per_page to calculate it automatically.
    Calls action / on_action with { id, panel, page, total_pages } when the page changes.

    Example:
    { type = 'pager', id = 'page', page = 1, total_pages = 5, action = 'dev_page' }
*/

import { Component } from '../../core/Component.js';
import { send_nui_callback } from '../../utils/nui.js';

function calc_total_pages(d) {
    if (typeof d.total_pages === 'number' && d.total_pages > 0) {
        return Math.max(1, Math.floor(d.total_pages));
    }
    if (typeof d.total === 'number' && d.total >= 0) {
        const perPage = Math.max(1, Math.floor(d.per_page || 10));
        return Math.max(1, Math.ceil(d.total / perPage));
    }
    return 1;
}

export class Pager extends Component {
    constructor(d = {}) {
        super({ ...d, type: 'pager' });

        this.action = d.action || '';
        this.data = d.data || {};
        this.total_pages = calc_total_pages(d);
        this.page = this.clamp_page(d.page ?? 1);

        this.$prev = $('<button type="button" class="pager_btn pager_prev" aria-label="Previous page">‹</button>');
        this.$status = $('<span class="pager_status"></span>');
        this.$next = $('<button type="button" class="pager_btn pager_next" aria-label="Next page">›</button>');

        this.$el = $('<div class="c_pager"></div>').append(this.$prev, this.$status, this.$next);

        this.ready(d);
        this.configure(d);
        this.render();

        this.$prev.on('click', () => this.go(this.page - 1));
        this.$next.on('click', () => this.go(this.page + 1));
    }

    clamp_page(p) {
        const n = Number.isFinite(Number(p)) ? Math.floor(Number(p)) : 1;
        return Math.min(Math.max(1, n), this.total_pages);
    }

    configure(d) {
        if ('action' in d) this.action = d.action || '';
        if ('data' in d) this.data = d.data || {};
        if ('total_pages' in d || 'total' in d || 'per_page' in d) {
            this.total_pages = calc_total_pages({
                total_pages: 'total_pages' in d ? d.total_pages : this.total_pages,
                total: d.total,
                per_page: d.per_page
            });
        }
        if ('disabled' in d) {
            this.$el.toggleClass('is_disabled', !!d.disabled);
        }
    }

    render() {
        this.page = this.clamp_page(this.page);
        const disabled = this.$el.hasClass('is_disabled');

        this.$status.text(`${this.page} / ${this.total_pages}`);
        this.$prev.prop('disabled', disabled || this.page <= 1);
        this.$next.prop('disabled', disabled || this.page >= this.total_pages);
    }

    go(nextPage, notify = true) {
        const clamped = this.clamp_page(nextPage);
        if (clamped === this.page) {
            this.render();
            return;
        }

        this.page = clamped;
        this.render();

        if (!notify || !this.action) return;

        const panel = this.get_panel();
        send_nui_callback(this.action, {
            ...this.data,
            id: this.id,
            panel: panel ? panel.id : '',
            page: this.page,
            total_pages: this.total_pages
        }).catch((err) => {
            console.error(`[Pager] Callback "${this.action}" failed:`, err);
        });
    }

    get_value() {
        return this.page;
    }

    update(data = {}) {
        super.update(data);
        this.configure(data);
        if ('page' in data) {
            this.page = this.clamp_page(data.page);
        } else {
            this.page = this.clamp_page(this.page);
        }
        this.render();
    }
}