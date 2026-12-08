/*
    Notes:
    Label and value rows, good for stats and details.
    Rows are matched by key (or by label when there is no key), so an update only changes the rows that changed.
    To change one value later: cup.component('stats', { set = { health = 380 } })
    A set value can also be a table, like { value = 90, color = '#f66' }.

    Example:
    { type = 'kvp', id = 'stats', rows = {
        { key = 'health', label = 'Health', value = 375 },
        { key = 'speed', label = 'Speed', value = '100%', color = '#6f6' },
    } }
*/

import { Component } from '../../core/Component.js';

export class Kvp extends Component {
    constructor(d = {}) {
        super({ ...d, type: 'kvp' });

        this.state = {};
        this.$rows = {};
        this.cache = {};
        this.filter_text = '';

        this.$el = $('<div class="c_kvp"></div>');
        this.ready(d);
        this.set_rows(this.rows_from(d));
    }

    rows_from(d) {
        if (Array.isArray(d.rows)) return d.rows;
        if (d.label !== undefined) return [{ label: d.label, value: d.value }];
        return [];
    }

    update(data = {}) {
        super.update(data);
        if ('rows' in data || 'label' in data) this.set_rows(this.rows_from(data));
        if ('set' in data) this.set_values(data.set);
    }

    set_rows(rows) {
        const next = {};
        const order = [];

        rows.forEach((row, i) => {
            const key = String(row.key ?? row.label ?? i);
            next[key] = { ...row, key };
            order.push(key);
        });

        Object.keys(this.$rows).forEach((key) => {
            if (key in next) return;
            this.$rows[key].remove();
            delete this.$rows[key];
            delete this.cache[key];
        });

        this.state = next;

        order.forEach((key) => {
            this.paint(key);
            this.$el.append(this.$rows[key]);
        });

        this.apply_filter();
    }

    set_values(map = {}) {
        Object.entries(map).forEach(([key, v]) => {
            const row = this.state[key];
            if (!row) return;

            const patch = v && typeof v === 'object' ? v : { value: v };
            this.state[key] = { ...row, ...patch, key };
            this.paint(key);
        });

        this.apply_filter();
    }

    paint(key) {
        const row = this.state[key];

        if (!this.$rows[key]) {
            this.$rows[key] = $('<div class="kvp_row"><span class="kvp_label"></span><span class="kvp_value"></span></div>');
        }

        const sig = JSON.stringify(row);
        if (this.cache[key] === sig) return;
        this.cache[key] = sig;

        const $row = this.$rows[key];
        $row.children('.kvp_label').text(row.label ?? '');
        $row.children('.kvp_value').text(row.value ?? '').css('color', row.color || '');

        if (row.hint) $row.attr('title', row.hint);
        else $row.removeAttr('title');
    }

    filter(text) {
        this.filter_text = String(text || '').trim().toLowerCase();
        this.apply_filter();
    }

    apply_filter() {
        const text = this.filter_text;

        Object.entries(this.state).forEach(([key, row]) => {
            const hit = !text || `${row.label ?? ''} ${row.value ?? ''}`.toLowerCase().includes(text);
            this.$rows[key].toggleClass('is_hidden', !hit);
        });
    }
}