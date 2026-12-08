/*
    Notes:
    A search box.
    filter = 'id' hides what does not match in another component (slot_grid, list, cards or kvp),
    even when it is inside a row or tabs. filter can also be a list of ids.
    on_action is optional and runs after the player stops typing, with data.value.

    Example:
    { type = 'search', id = 'q', placeholder = 'Search items...', filter = 'inv' }
*/

import { Component } from '../../core/Component.js';
import { send_nui_callback } from '../../utils/nui.js';

export class Search extends Component {
    constructor(d = {}) {
        super({ ...d, type: 'search' });

        this.action = d.action || '';
        this.data = d.data || {};
        this.targets = d.filter ? [].concat(d.filter) : [];
        this.delay = d.delay ?? 250;
        this.timer = null;

        this.$el = $(`
            <div class="c_search">
                <span class="search_icon">⌕</span>
                <input type="text" autocomplete="off" spellcheck="false">
                <button type="button" class="search_clear">✕</button>
            </div>
        `);
        this.$input = this.$el.find('input');
        this.$clear = this.$el.find('.search_clear');

        this.ready(d);
        this.set_placeholder(d.placeholder ?? 'Search...');
        if (d.value) this.$input.val(d.value);
        this.sync();

        this.$input.on('input', () => {
            this.sync();
            clearTimeout(this.timer);
            this.timer = setTimeout(() => this.run(), this.delay);
        });

        this.$input.on('keydown', (e) => {
            if (e.key === 'Enter') this.run();
            if (e.key === 'Escape') this.set_value('', true);
        });

        this.$clear.on('click', () => this.set_value('', true));
    }

    update(data = {}) {
        super.update(data);
        if ('placeholder' in data) this.set_placeholder(data.placeholder);
        if ('action' in data) this.action = data.action || '';
        if ('data' in data) this.data = data.data || {};
        if ('filter' in data) this.targets = data.filter ? [].concat(data.filter) : [];
        if ('delay' in data) this.delay = data.delay ?? 250;
        if ('value' in data) this.set_value(data.value || '');
    }

    get_value() {
        return this.$input.val();
    }

    set_placeholder(text) {
        this.$input.attr('placeholder', text || '');
    }

    set_value(value, run = false) {
        this.$input.val(value);
        this.sync();
        if (run) this.run();
        else this.filter_targets();
    }

    sync() {
        this.$el.toggleClass('has_text', this.get_value().length > 0);
    }

    filter_targets() {
        const panel = this.get_panel();
        if (!panel) return;

        const text = this.get_value();
        this.targets.forEach((id) => {
            const comp = panel.get_component(id);
            if (comp) comp.filter(text);
        });
    }

    run() {
        clearTimeout(this.timer);
        this.filter_targets();
        if (!this.action) return;

        const panel = this.get_panel();
        send_nui_callback(this.action, {
            ...this.data,
            id: this.id,
            panel: panel ? panel.id : '',
            value: this.get_value()
        }).catch((err) => {
            console.error(`[Search] Callback "${this.action}" failed:`, err);
        });
    }

    destroy() {
        clearTimeout(this.timer);
        super.destroy();
    }
}