/*
    Notes:
    A bar for health, stamina, weight, crafting or XP.
    text = 'auto' shows value/max. Give your own words, or text = false to hide it.
    color changes the colour of the bar.
    Change it later with cup.component('hp', { value = 50 })

    Example:
    { type = 'progress', id = 'hp', label = 'Health', value = 75, max = 100, color = '#e53935' }
*/

import { Component } from '../../core/Component.js';

export class Progress extends Component {
    constructor(d = {}) {
        super({ ...d, type: 'progress' });

        this.value = 0;
        this.max = 100;
        this.text = 'auto';

        this.$el = $(`
            <div class="c_progress">
                <div class="progress_label"></div>
                <div class="progress_track">
                    <div class="progress_fill"></div>
                    <span class="progress_text"></span>
                </div>
            </div>
        `);
        this.$label = this.$el.find('.progress_label');
        this.$fill = this.$el.find('.progress_fill');
        this.$text = this.$el.find('.progress_text');

        this.ready(d);
        this.update({ value: 0, max: 100, text: 'auto', label: '', ...d });
    }

    update(data = {}) {
        super.update(data);

        if ('value' in data) this.value = Number(data.value) || 0;
        if ('max' in data) this.max = Number(data.max) || 100;
        if ('text' in data) this.text = data.text;
        if ('label' in data) this.$label.text(data.label || '').toggle(!!data.label);
        if ('color' in data) this.$fill.css('background', data.color || '');

        const pct = Math.max(0, Math.min(100, (this.value / this.max) * 100));
        this.$fill.css('width', `${pct}%`);

        const shown = this.text === 'auto' || this.text === undefined ? `${this.value}/${this.max}` : this.text;
        this.$text.text(shown === false ? '' : shown);
    }
}