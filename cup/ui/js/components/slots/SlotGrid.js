/*
    Notes:
    Slots for an inventory, stash, hotbar or equipment.
    Every grid has its own id, so you can have many at once (pockets, vest, backpack, bank).
    slots is a number (slots 1 to n), or a list for named slots: { { key = 'head', label = 'Head', icon = '🪖' } }
    items is slot -> item, and an item is { name, count, durability, metadata }. Names and icons come from cup.items().

    Dragging an item to another slot, even in another grid or panel, runs on_move of the grid it came from.
    It receives from_grid, from_slot, to_grid, to_slot, name and count. Hold Shift to move half the stack, Ctrl for one.
    Nothing moves by itself: change your data, then send it back with cup.component(id, { items = items }).
    on_use runs on double click, on_drop when an item is dragged out of the UI, and menu adds a right click menu.
    To empty one slot in an update use false: cup.component('pockets', { set = { [3] = false } })

    Example:
    { type = 'slot_grid', id = 'pockets', slots = 4, columns = 4, items = pockets, on_move = function(data) ... end, on_use = function(data) ... end }
*/

import { Component } from '../../core/Component.js';
import { send_nui_callback } from '../../utils/nui.js';
import { render_icon } from '../../utils/icon.js';
import { resolve, describe } from '../../utils/items.js';
import { tooltip } from '../../utils/tooltip.js';
import { context_menu } from '../../utils/context_menu.js';

export class SlotGrid extends Component {
    constructor(d = {}) {
        super({ ...d, type: 'slot_grid' });

        this.order = [];
        this.orig = {};
        this.meta = {};
        this.cells = {};
        this.keys = {};
        this.items = {};
        this.columns = 0;
        this.sig = '';
        this.filter_text = '';

        this.data = d.data || {};
        this.move_action = d.move_action || '';
        this.use_action = d.use_action || '';
        this.drop_action = d.drop_action || '';
        this.menu = d.menu || [];
        this.tip = d.tooltip !== false;

        this.$el = $('<div class="c_slot_grid" data-no_drag></div>');
        this.$el.data('component', this);

        this.ready(d);
        this.$el.toggleClass('show_labels', d.labels === true);

        this.build(d.slots ?? 20, d.columns || 5);
        this.set_items(d.items);
        this.bind();
    }

    build(slots, columns) {
        const list = typeof slots === 'number' ? Array.from({ length: slots }, (_, i) => i + 1) : slots;

        this.columns = columns;
        this.sig = JSON.stringify([slots, columns]);
        this.order = [];
        this.orig = {};
        this.meta = {};
        this.cells = {};
        this.keys = {};

        list.forEach((s) => {
            const meta = s && typeof s === 'object' ? s : { key: s };
            const k = String(meta.key);
            this.order.push(k);
            this.orig[k] = meta.key;
            this.meta[k] = meta;
        });

        this.$el.empty().css('grid-template-columns', `repeat(${columns}, var(--slot-size))`);

        this.order.forEach((k) => {
            const $cell = $(`
                <div class="slot">
                    <div class="slot_icon"></div>
                    <span class="slot_count"></span>
                    <span class="slot_label"></span>
                    <div class="slot_bar"><div class="slot_bar_fill"></div></div>
                </div>
            `).attr('data-slot', k);

            this.cells[k] = $cell;
            this.$el.append($cell);
            this.render_slot(k);
        });
    }

    update(data = {}) {
        super.update(data);

        if ('move_action' in data) this.move_action = data.move_action || '';
        if ('use_action' in data) this.use_action = data.use_action || '';
        if ('drop_action' in data) this.drop_action = data.drop_action || '';
        if ('menu' in data) this.menu = data.menu || [];
        if ('data' in data) this.data = data.data || {};
        if ('labels' in data) this.$el.toggleClass('show_labels', data.labels === true);

        if ('slots' in data || 'columns' in data) {
            const slots = data.slots ?? JSON.parse(this.sig)[0];
            const columns = data.columns || this.columns;

            if (JSON.stringify([slots, columns]) !== this.sig) {
                this.build(slots, columns);
                Object.keys(this.items).forEach((k) => { if (!(k in this.cells)) delete this.items[k]; });
                this.order.forEach((k) => this.render_slot(k));
            }
        }

        if ('items' in data) this.set_items(data.items);
        if ('set' in data) this.set_slots(data.set);
    }

    normalize(items) {
        if (!items) return [];
        if (Array.isArray(items)) return items.map((it, i) => it && { slot: i + 1, ...it }).filter(Boolean);
        return Object.entries(items).map(([key, it]) => ({ slot: key, ...it }));
    }

    set_items(items) {
        this.items = {};

        this.normalize(items).forEach((it) => {
            const k = String(it.slot);
            if (k in this.cells) this.items[k] = { ...it, slot: this.orig[k] };
        });

        this.order.forEach((k) => this.render_slot(k));
    }

    set_slots(map = {}) {
        Object.entries(map).forEach(([key, value]) => {
            const k = String(key);
            if (!(k in this.cells)) return;

            const is_item = value && typeof value === 'object' && !Array.isArray(value) && Object.keys(value).length;
            if (is_item) this.items[k] = { ...value, slot: this.orig[k] };
            else delete this.items[k];

            this.render_slot(k);
        });
    }

    get_item(slot) {
        return this.items[String(slot)] || null;
    }

    render_slot(k) {
        this.paint_slot(k);
        this.apply_filter(k);
    }

    paint_slot(k) {
        const item = this.items[k] || null;
        const sig = item ? JSON.stringify(item) : '';
        if (this.keys[k] === sig) return;
        this.keys[k] = sig;

        const $cell = this.cells[k];
        const $icon = $cell.children('.slot_icon');
        const $count = $cell.children('.slot_count');
        const $label = $cell.children('.slot_label');
        const $bar = $cell.find('.slot_bar_fill');

        $cell.toggleClass('has_item', !!item);

        if (!item) {
            const meta = this.meta[k];
            render_icon($icon, { icon: meta.icon || '' });
            $count.text('');
            $label.text(meta.label || '');
            $cell.removeClass('has_dur').removeAttr('title');
            return;
        }

        const it = resolve(item);
        const name = it.label || it.name || '';

        render_icon($icon, it, name.slice(0, 2));
        $count.text(it.count > 1 ? it.count : '');
        $label.text(name);

        const dur = it.durability ?? it.metadata.durability;
        const has_dur = typeof dur === 'number';
        $cell.toggleClass('has_dur', has_dur);
        if (has_dur) {
            const pct = Math.max(0, Math.min(100, dur));
            $bar.css({ width: `${pct}%`, background: `hsl(${pct * 1.2}, 70%, 45%)` });
        }
    }

    filter(text) {
        this.filter_text = String(text || '').trim().toLowerCase();
        this.order.forEach((k) => this.apply_filter(k));
    }

    apply_filter(k) {
        const text = this.filter_text;
        const $cell = this.cells[k];
        if (!$cell) return;

        const item = this.items[k];
        let hit = !text;

        if (!hit && item) {
            const it = resolve(item);
            hit = `${it.label || ''} ${it.name || ''}`.toLowerCase().includes(text);
        }

        $cell.toggleClass('is_filtered', !hit);
    }

    bind() {
        const key_of = (e) => String($(e.currentTarget).attr('data-slot'));

        this.$el.on('mousedown', '.slot.has_item', (e) => {
            if (e.button !== 0) return;
            e.preventDefault();
            this.press(e, key_of(e));
        });

        this.$el.on('dblclick', '.slot.has_item', (e) => {
            if (!this.use_action) return;
            const k = key_of(e);
            const item = this.items[k];
            if (item) this.send(this.use_action, { grid: this.id, slot: this.orig[k], name: item.name });
        });

        this.$el.on('contextmenu', '.slot.has_item', (e) => {
            if (!this.menu.length) return;
            e.preventDefault();
            tooltip.hide();

            const k = key_of(e);
            const item = this.items[k];
            context_menu.show(e.clientX, e.clientY, this.menu, {
                ...this.data,
                grid: this.id,
                slot: this.orig[k],
                name: item.name,
                count: item.count
            });
        });

        this.$el.on('mouseenter', '.slot.has_item', (e) => {
            if (!this.tip || context_menu.is_open()) return;
            tooltip.show(describe(this.items[key_of(e)]), e.clientX, e.clientY);
        });
        this.$el.on('mousemove', '.slot.has_item', (e) => tooltip.move(e.clientX, e.clientY));
        this.$el.on('mouseleave', '.slot', () => tooltip.hide());
    }

    press(e, from_key) {
        const start_x = e.clientX;
        const start_y = e.clientY;
        let ghost = null;
        let $hover = null;

        const move = (ev) => {
            if (!ghost) {
                if (Math.hypot(ev.clientX - start_x, ev.clientY - start_y) < 4) return;
                ghost = this.begin_drag(from_key);
            }

            ghost.css({ left: ev.clientX, top: ev.clientY });

            const $target = this.slot_at(ev.clientX, ev.clientY);
            if ($hover && (!$target || $target[0] !== $hover[0])) $hover.removeClass('is_target');
            if ($target) $target.addClass('is_target');
            $hover = $target;
        };

        const up = (ev) => {
            $(document).off('mousemove', move).off('mouseup', up);
            if (!ghost) return;

            ghost.remove();
            if ($hover) $hover.removeClass('is_target');
            if (this.cells[from_key]) this.cells[from_key].removeClass('is_drag_source');

            this.drop(from_key, ev);
        };

        $(document).on('mousemove', move).on('mouseup', up);
    }

    begin_drag(k) {
        tooltip.hide();

        const $cell = this.cells[k];
        const rect = $cell[0].getBoundingClientRect();
        const $ghost = $cell.clone().addClass('slot_ghost').css({ width: rect.width, height: rect.height });

        this.applied_vars.forEach((name) => {
            $ghost[0].style.setProperty(name, this.$el[0].style.getPropertyValue(name));
        });

        $cell.addClass('is_drag_source');
        $('body').append($ghost);
        return $ghost;
    }

    slot_at(x, y) {
        const $slot = $(document.elementFromPoint(x, y)).closest('.slot');
        return $slot.length ? $slot : null;
    }

    drop(from_key, ev) {
        const item = this.items[from_key];
        if (!item) return;

        const total = item.count || 1;
        let count = total;
        if (ev.shiftKey) count = Math.max(1, Math.floor(total / 2));
        else if (ev.ctrlKey) count = 1;

        const $target = this.slot_at(ev.clientX, ev.clientY);

        if ($target) {
            const to = $target.closest('.c_slot_grid').data('component');
            const to_key = String($target.attr('data-slot'));

            if (!to || (to === this && to_key === from_key)) return;

            if (this.move_action) {
                this.send(this.move_action, {
                    from_grid: this.id,
                    from_slot: this.orig[from_key],
                    to_grid: to.id,
                    to_slot: to.orig[to_key],
                    name: item.name,
                    count
                });
            }
            return;
        }

        const outside = !$(document.elementFromPoint(ev.clientX, ev.clientY)).closest('.panel').length;
        if (outside && this.drop_action) {
            this.send(this.drop_action, { grid: this.id, slot: this.orig[from_key], name: item.name, count });
        }
    }

    send(action, payload) {
        send_nui_callback(action, { ...this.data, ...payload }).catch((err) => {
            console.error(`[SlotGrid] Callback "${action}" failed:`, err);
        });
    }

    destroy() {
        tooltip.hide();
        super.destroy();
    }
}