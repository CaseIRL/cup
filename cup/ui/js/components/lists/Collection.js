/*
    Notes:
    The shared parent of list and cards.
    Rows or cards are matched by id and updated in place, so a refresh does not rebuild them.
    on_action runs on click and receives data.item (the id). select = true keeps the clicked one highlighted.
    menu adds a right click menu, each entry has its own on_action.
    An entry can use item = 'bread' to take its label and icon from the item definitions.
    To change one entry later: cup.component('id', { set = { [1] = { right = '1d' } } })
*/

import { Component } from '../../core/Component.js';
import { send_nui_callback } from '../../utils/nui.js';
import { context_menu } from '../../utils/context_menu.js';
import { tooltip } from '../../utils/tooltip.js';
import { resolve, describe } from '../../utils/items.js';

export class Collection extends Component {
    constructor(d, type, css_class, list_key) {
        super({ ...d, type });

        this.list_key = list_key;
        this.action = d.action || '';
        this.data = d.data || {};
        this.select = d.select === true;
        this.menu = d.menu || [];
        this.selected = d.selected !== undefined ? String(d.selected) : '';

        this.entries = {};
        this.$items = {};
        this.cache = {};
        this.filter_text = '';

        this.$el = $(`<div class="${css_class}"></div>`);
        this.ready(d);
        this.sync_clickable();
        this.bind();
        this.set_entries(d[list_key]);
    }

    sync_clickable() {
        this.$el.toggleClass('is_clickable', !!(this.action || this.select));
    }

    bind() {
        const key_of = (e) => String($(e.currentTarget).attr('data-key'));

        this.$el.on('click', '.c_item', (e) => this.pick(key_of(e)));

        this.$el.on('contextmenu', '.c_item', (e) => {
            if (!this.menu.length) return;
            e.preventDefault();

            const entry = this.entries[key_of(e)];
            const panel = this.get_panel();

            context_menu.show(e.clientX, e.clientY, this.menu, {
                ...this.data,
                id: this.id,
                panel: panel ? panel.id : '',
                item: entry ? entry.id : ''
            });
        });

        this.$el.on('mouseenter', '.c_item', (e) => {
            const content = this.tip(this.entries[key_of(e)]);
            if (content) tooltip.show(content, e.clientX, e.clientY);
        });
        this.$el.on('mousemove', '.c_item', (e) => tooltip.move(e.clientX, e.clientY));
        this.$el.on('mouseleave', '.c_item', () => tooltip.hide());
    }

    tip(entry) {
        if (!entry) return null;
        if (entry.tooltip) return entry.tooltip;
        if (entry.item) return describe({ ...entry, name: entry.item });
        return null;
    }

    update(data = {}) {
        super.update(data);

        if ('action' in data) this.action = data.action || '';
        if ('data' in data) this.data = data.data || {};
        if ('menu' in data) this.menu = data.menu || [];
        if ('select' in data) this.select = data.select === true;
        this.sync_clickable();

        if (this.list_key in data) this.set_entries(data[this.list_key]);
        if ('set' in data) this.patch(data.set);
        if ('selected' in data) {
            this.selected = data.selected === null || data.selected === false ? '' : String(data.selected);
            this.refresh_active();
        }
    }

    set_entries(list) {
        const next = {};
        const order = [];

        (Array.isArray(list) ? list : []).forEach((entry, i) => {
            const id = entry.id ?? i;
            next[String(id)] = { ...entry, id };
            order.push(String(id));
        });

        Object.keys(this.$items).forEach((key) => {
            if (key in next) return;
            this.$items[key].remove();
            delete this.$items[key];
            delete this.cache[key];
        });

        this.entries = next;

        order.forEach((key) => {
            if (!this.$items[key]) {
                this.$items[key] = this.make().addClass('c_item').attr('data-key', key);
            }
            this.paint_entry(key);
            this.$el.append(this.$items[key]);
        });

        this.apply_filter();
    }

    patch(map = {}) {
        Object.entries(map).forEach(([key, fields]) => {
            const entry = this.entries[String(key)];
            if (!entry) return;
            this.entries[String(key)] = { ...entry, ...fields, id: entry.id };
            this.paint_entry(String(key));
        });

        this.apply_filter();
    }

    paint_entry(key) {
        const entry = this.entries[key];
        const $el = this.$items[key];

        const sig = JSON.stringify(entry);
        if (this.cache[key] !== sig) {
            this.cache[key] = sig;
            const it = entry.item ? { ...resolve({ ...entry, name: entry.item }), ...entry } : entry;
            this.paint($el, it);
        }

        $el.toggleClass('is_disabled', !!entry.disabled);
        $el.toggleClass('is_active', !!entry.active || (this.select && this.selected === key));
    }

    refresh_active() {
        Object.keys(this.$items).forEach((key) => {
            const entry = this.entries[key];
            this.$items[key].toggleClass('is_active', !!entry.active || (this.select && this.selected === key));
        });
    }

    pick(key) {
        const entry = this.entries[key];
        if (!entry || entry.disabled) return;

        if (this.select) {
            this.selected = key;
            this.refresh_active();
        }

        if (!this.action) return;

        const panel = this.get_panel();
        send_nui_callback(this.action, {
            ...this.data,
            id: this.id,
            panel: panel ? panel.id : '',
            item: entry.id,
            index: Object.keys(this.entries).indexOf(key)
        }).catch((err) => {
            console.error(`[${this.type}] Callback "${this.action}" failed:`, err);
        });
    }

    get_value() {
        if (!this.select) return undefined;
        const entry = this.entries[this.selected];
        return entry ? entry.id : null;
    }

    filter(text) {
        this.filter_text = String(text || '').trim().toLowerCase();
        this.apply_filter();
    }

    apply_filter() {
        const text = this.filter_text;

        Object.entries(this.entries).forEach(([key, entry]) => {
            const it = entry.item ? { ...resolve({ ...entry, name: entry.item }), ...entry } : entry;
            const hay = `${it.title ?? ''} ${it.label ?? ''} ${it.sub ?? ''} ${it.right ?? ''}`.toLowerCase();
            this.$items[key].toggleClass('is_hidden', !!text && !hay.includes(text));
        });
    }

    destroy() {
        tooltip.hide();
        super.destroy();
    }
}