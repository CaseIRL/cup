/*
    Notes:
    A Tarkov-style grid inventory. The grid is width x height cells and every item takes up w x h cells.
    Use it for backpacks, vests, stashes and containers. Every grid has its own id, so you can have many at once.

    items is a list, and an item is { id, name, count, x, y, w, h, rotated, durability, metadata }.
    id is unique per item (two bandages are two different ids), x and y are the top left cell and start at 1.
    w and h can also come from cup.items() (a definition with w = 2, h = 3), and the entry wins if it sets them.
    rotated = true swaps w and h.

    Dragging an item shows where it will land: green fits, orange sits on top of exactly one other item, red is blocked.
    Press R while dragging to rotate. Hold Shift to move half the stack, Ctrl for one.
    Releasing over an invalid spot does nothing. Otherwise on_move of the grid it came from receives
    from_grid, id, name, count, to_grid, to_x, to_y, rotated and over (the id of the item underneath, or nil).
    Nothing moves by itself: you check it (merge, swap, reject) then send the new items with cup.component(id, { items = items }).
    on_use runs on double click, on_drop when an item is dragged out of the UI, and menu adds a right click menu.
    To change one item in an update use set, and false removes it: cup.component('bag', { set = { ['a1'] = false } })

    Example:
    { type = 'item_grid', id = 'bag', width = 8, height = 6, items = bag, on_move = function(data) ... end }
*/

import { Component } from '../../core/Component.js';
import { send_nui_callback } from '../../utils/nui.js';
import { render_icon } from '../../utils/icon.js';
import { resolve, describe } from '../../utils/items.js';
import { tooltip } from '../../utils/tooltip.js';
import { context_menu } from '../../utils/context_menu.js';

let uid = 0;

export class ItemGrid extends Component {
    constructor(d = {}) {
        super({ ...d, type: 'item_grid' });

        this.width = 0;
        this.height = 0;
        this.items = {};
        this.cells = [];
        this.nodes = {};
        this.keys = {};
        this.filter_text = '';

        this.data = d.data || {};
        this.move_action = d.move_action || '';
        this.use_action = d.use_action || '';
        this.drop_action = d.drop_action || '';
        this.menu = d.menu || [];
        this.tip = d.tooltip !== false;
        this.rotatable = d.rotate !== false;

        this.$el = $('<div class="c_item_grid" data-no_drag></div>');
        this.$el.data('component', this);
        this.$cells = $('<div class="ig_cells"></div>');
        this.$items = $('<div class="ig_items"></div>');
        this.$preview = $('<div class="ig_preview" style="display: none;"></div>');
        this.$items.append(this.$preview);
        this.$el.append(this.$cells, this.$items);

        this.ready(d);

        this.build(d.width || 8, d.height || 6);
        this.set_items(d.items);
        this.bind();
    }

    build(width, height) {
        this.width = Math.max(1, Math.floor(width));
        this.height = Math.max(1, Math.floor(height));

        const template = {
            'grid-template-columns': `repeat(${this.width}, var(--item-grid-cell))`,
            'grid-template-rows': `repeat(${this.height}, var(--item-grid-cell))`
        };

        this.$cells.css(template).empty();
        this.$items.css(template);
        this.$cells.append(Array.from({ length: this.width * this.height }, () => '<div class="ig_cell"></div>').join(''));
    }

    update(data = {}) {
        super.update(data);

        if ('move_action' in data) this.move_action = data.move_action || '';
        if ('use_action' in data) this.use_action = data.use_action || '';
        if ('drop_action' in data) this.drop_action = data.drop_action || '';
        if ('menu' in data) this.menu = data.menu || [];
        if ('rotate' in data) this.rotatable = data.rotate !== false;
        if ('data' in data) this.data = data.data || {};

        if ('width' in data || 'height' in data) {
            const width = data.width || this.width;
            const height = data.height || this.height;

            if (width !== this.width || height !== this.height) {
                this.build(width, height);
                this.paint_all();
            }
        }

        if ('items' in data) this.set_items(data.items);
        if ('set' in data) this.set_some(data.set);
    }

    /* data */

    normalize(entry, fallback_id) {
        const it = resolve(entry);
        const rotated = it.rotated === true;
        const w = Math.max(1, it.w || 1);
        const h = Math.max(1, it.h || 1);

        return {
            ...entry,
            id: String(entry.id ?? fallback_id ?? `ig_${++uid}`),
            x: Math.max(1, Math.floor(entry.x || 1)),
            y: Math.max(1, Math.floor(entry.y || 1)),
            bw: w,
            bh: h,
            w: rotated ? h : w,
            h: rotated ? w : h
        };
    }

    set_items(items) {
        this.items = {};

        const list = Array.isArray(items) ? items : Object.values(items || {});
        list.forEach((entry) => {
            if (!entry || typeof entry !== 'object') return;
            const it = this.normalize(entry);
            this.items[it.id] = it;
        });

        this.paint_all();
    }

    set_some(map = {}) {
        Object.entries(map).forEach(([id, value]) => {
            const is_item = value && typeof value === 'object' && !Array.isArray(value) && Object.keys(value).length;

            if (is_item) this.items[String(id)] = this.normalize(value, id);
            else delete this.items[String(id)];
        });

        this.paint_all();
    }

    get_item(id) {
        return this.items[String(id)] || null;
    }

    /* painting */

    paint_all() {
        Object.keys(this.nodes).forEach((id) => {
            if (!(id in this.items)) {
                this.nodes[id].remove();
                delete this.nodes[id];
                delete this.keys[id];
            }
        });

        Object.keys(this.items).forEach((id) => this.paint_item(id));
        this.apply_filter();
    }

    paint_item(id) {
        const item = this.items[id];
        const sig = JSON.stringify(item);
        const existing = this.nodes[id];

        if (existing && this.keys[id] === sig) return;
        this.keys[id] = sig;

        const $node = existing || $(`
            <div class="ig_item">
                <div class="ig_icon"></div>
                <span class="ig_count"></span>
                <span class="ig_label"></span>
                <div class="ig_bar"><div class="ig_bar_fill"></div></div>
            </div>
        `).attr('data-item', id);

        if (!existing) {
            this.nodes[id] = $node;
            this.$items.append($node);
        }

        const it = resolve(item);
        const name = it.label || it.name || '';

        $node.css({
            'grid-column': `${item.x} / span ${item.w}`,
            'grid-row': `${item.y} / span ${item.h}`
        });

        render_icon($node.children('.ig_icon'), it, name.slice(0, 2));
        $node.children('.ig_count').text(it.count > 1 ? it.count : '');
        $node.children('.ig_label').text(name);

        const dur = it.durability ?? it.metadata.durability;
        const has_dur = typeof dur === 'number';
        $node.toggleClass('has_dur', has_dur);
        if (has_dur) {
            const pct = Math.max(0, Math.min(100, dur));
            $node.find('.ig_bar_fill').css({ width: `${pct}%`, background: `hsl(${pct * 1.2}, 70%, 45%)` });
        }
    }

    filter(text) {
        this.filter_text = String(text || '').trim().toLowerCase();
        this.apply_filter();
    }

    apply_filter() {
        const text = this.filter_text;

        Object.entries(this.nodes).forEach(([id, $node]) => {
            let hit = !text;

            if (!hit) {
                const it = resolve(this.items[id]);
                hit = `${it.label || ''} ${it.name || ''}`.toLowerCase().includes(text);
            }

            $node.toggleClass('is_filtered', !hit);
        });
    }

    /* placement */

    // Which items would a w x h box at x, y sit on? Returns null when it falls outside the grid.
    check(x, y, w, h, ignore) {
        if (x < 1 || y < 1 || x + w - 1 > this.width || y + h - 1 > this.height) return null;

        return Object.values(this.items).filter((o) => {
            if (o.id === ignore) return false;
            return x < o.x + o.w && x + w > o.x && y < o.y + o.h && y + h > o.y;
        });
    }

    // True when there is room for a w x h item anywhere, handy for pickups on the Lua side mirrored here.
    find_space(w, h, ignore) {
        for (let y = 1; y <= this.height - h + 1; y++) {
            for (let x = 1; x <= this.width - w + 1; x++) {
                if (this.check(x, y, w, h, ignore).length === 0) return { x, y };
            }
        }
        return null;
    }

    cell_at(x, y) {
        const rect = this.$cells[0].getBoundingClientRect();
        const cell = rect.width / this.width;

        return {
            col: Math.floor((x - rect.left) / cell) + 1,
            row: Math.floor((y - rect.top) / cell) + 1,
            cell
        };
    }

    grid_at(x, y) {
        const $grid = $(document.elementFromPoint(x, y)).closest('.c_item_grid');
        return $grid.length ? $grid.data('component') : null;
    }

    /* events */

    bind() {
        const id_of = (e) => String($(e.currentTarget).attr('data-item'));

        this.$el.on('mousedown', '.ig_item', (e) => {
            if (e.button !== 0) return;
            e.preventDefault();
            this.press(e, id_of(e));
        });

        this.$el.on('dblclick', '.ig_item', (e) => {
            if (!this.use_action) return;
            const item = this.items[id_of(e)];
            if (item) this.send(this.use_action, { grid: this.id, id: item.id, name: item.name });
        });

        this.$el.on('contextmenu', '.ig_item', (e) => {
            const item = this.items[id_of(e)];
            const entries = [...this.menu];

            if (this.rotatable && this.move_action && item.bw !== item.bh) {
                entries.unshift({ label: 'Rotate', icon: '⟳', run: () => this.rotate(item.id) });
            }

            if (!entries.length) return;
            e.preventDefault();
            tooltip.hide();

            context_menu.show(e.clientX, e.clientY, entries, {
                ...this.data,
                grid: this.id,
                id: item.id,
                name: item.name,
                count: item.count
            });
        });

        this.$el.on('mouseenter', '.ig_item', (e) => {
            if (!this.tip || context_menu.is_open()) return;
            tooltip.show(describe(this.items[id_of(e)]), e.clientX, e.clientY);
        });
        this.$el.on('mousemove', '.ig_item', (e) => tooltip.move(e.clientX, e.clientY));
        this.$el.on('mouseleave', '.ig_item', () => tooltip.hide());
    }

    // Rotate in place. Lua gets a normal move to the same cell with rotated flipped, so one on_move handles everything.
    rotate(id) {
        const item = this.items[id];
        if (!item || !this.move_action) return;

        const rotated = item.rotated !== true;
        const w = rotated ? item.bh : item.bw;
        const h = rotated ? item.bw : item.bh;
        const hits = this.check(item.x, item.y, w, h, item.id);

        if (!hits || hits.length) {
            const $node = this.nodes[id];
            $node.removeClass('is_blocked');
            void $node[0].offsetWidth;
            $node.addClass('is_blocked');
            return;
        }

        this.send(this.move_action, {
            from_grid: this.id,
            id: item.id,
            name: item.name,
            count: item.count,
            to_grid: this.id,
            to_x: item.x,
            to_y: item.y,
            rotated,
            over: null
        });
    }

    press(e, id) {
        const item = this.items[id];
        const start_x = e.clientX;
        const start_y = e.clientY;

        const node = this.nodes[id][0].getBoundingClientRect();
        const state = {
            ghost: null,
            rotated: item.rotated === true,
            // where inside the item the player grabbed it, in cells
            grab_x: 0,
            grab_y: 0,
            cell: node.width / item.w,
            target: null,
            drop: null
        };

        const base = this.base_size(item);

        const move = (ev) => {
            if (!state.ghost) {
                if (Math.hypot(ev.clientX - start_x, ev.clientY - start_y) < 4) return;

                state.grab_x = Math.min(item.w - 1, Math.max(0, Math.floor((start_x - node.left) / state.cell)));
                state.grab_y = Math.min(item.h - 1, Math.max(0, Math.floor((start_y - node.top) / state.cell)));
                state.ghost = this.begin_drag(id, state);
                state.last = ev;
            }

            state.last = ev;
            this.drag_to(ev, item, base, state);
        };

        const flip = () => {
            if (!state.ghost || item.bw === item.bh) return;

            state.rotated = !state.rotated;
            [state.grab_x, state.grab_y] = [state.grab_y, state.grab_x];
            this.drag_to(state.last, item, base, state);
        };

        // R, or a right click while dragging. Captured on window so nothing else can swallow it.
        const key = (ev) => {
            if (ev.repeat || (ev.code !== 'KeyR' && ev.key !== 'r' && ev.key !== 'R')) return;
            ev.preventDefault();
            ev.stopImmediatePropagation();
            flip();
        };

        const right = (ev) => {
            if (ev.button !== 2 || !state.ghost) return;
            ev.preventDefault();
            flip();
        };

        const no_menu = (ev) => ev.preventDefault();

        const up = (ev) => {
            $(document).off('mousemove', move).off('mouseup', up).off('mousedown', right);
            window.removeEventListener('keydown', key, true);
            setTimeout(() => window.removeEventListener('contextmenu', no_menu, true));
            if (!state.ghost) return;

            state.ghost.remove();
            this.clear_preview(state);
            this.nodes[id]?.removeClass('is_drag_source');

            this.drop(id, ev, state, base);
        };

        $(document).on('mousemove', move).on('mouseup', up).on('mousedown', right);
        window.addEventListener('keydown', key, true);
        window.addEventListener('contextmenu', no_menu, true);
    }

    base_size(item) {
        // the size with rotation undone
        return { w: item.bw, h: item.bh };
    }

    dims(base, state) {
        return state.rotated ? { w: base.h, h: base.w } : { w: base.w, h: base.h };
    }

    begin_drag(id, state) {
        tooltip.hide();

        const $node = this.nodes[id];
        const $ghost = $node.clone().addClass('ig_ghost').removeAttr('style');

        this.applied_vars.forEach((name) => {
            $ghost[0].style.setProperty(name, this.$el[0].style.getPropertyValue(name));
        });

        $node.addClass('is_drag_source');
        $('body').append($ghost);
        return $ghost;
    }

    size_ghost(item, base, state) {
        const { w, h } = this.dims(base, state);
        state.ghost.css({ width: w * state.cell, height: h * state.cell });
    }

    drag_to(ev, item, base, state) {
        this.size_ghost(item, base, state);

        const { w, h } = this.dims(base, state);

        // the ghost hangs from the cell the player grabbed
        state.ghost.css({
            left: ev.clientX - (state.grab_x + 0.5) * state.cell,
            top: ev.clientY - (state.grab_y + 0.5) * state.cell
        });

        const grid = this.grid_at(ev.clientX, ev.clientY);

        if (state.target && state.target !== grid) state.target.$preview.hide();
        state.target = grid;
        state.drop = null;
        if (!grid) return;

        const at = grid.cell_at(ev.clientX, ev.clientY);
        const x = at.col - state.grab_x;
        const y = at.row - state.grab_y;
        const hits = grid.check(x, y, w, h, grid === this ? item.id : null);

        let kind = 'is_bad';
        if (hits && hits.length === 0) kind = 'is_ok';
        else if (hits && hits.length === 1) kind = 'is_over';

        // draw the box, clipped to the grid so it never leaks out
        const cx = Math.max(1, x);
        const cy = Math.max(1, y);
        const ex = Math.min(grid.width, x + w - 1);
        const ey = Math.min(grid.height, y + h - 1);

        if (ex < cx || ey < cy) {
            grid.$preview.hide();
        } else {
            grid.$preview
                .removeClass('is_ok is_over is_bad').addClass(kind)
                .css({ 'grid-column': `${cx} / ${ex + 1}`, 'grid-row': `${cy} / ${ey + 1}` })
                .show();
        }

        if (kind !== 'is_bad') {
            state.drop = { x, y, over: hits.length ? hits[0].id : null };
        }
    }

    clear_preview(state) {
        if (state.target) state.target.$preview.hide();
        this.$preview.hide();
    }

    drop(id, ev, state, base) {
        const item = this.items[id];
        if (!item) return;

        const total = item.count || 1;
        let count = total;
        if (ev.shiftKey) count = Math.max(1, Math.floor(total / 2));
        else if (ev.ctrlKey) count = 1;

        const to = state.target;
        const rotated = state.rotated;

        if (to) {
            if (!state.drop) return;

            const same_spot = to === this && state.drop.x === item.x && state.drop.y === item.y && rotated === (item.rotated === true);
            if (same_spot) return;

            // moving inside the same grid with no rules needs nothing from Lua, but we always ask it so it stays in charge
            if (this.move_action) {
                this.send(this.move_action, {
                    from_grid: this.id,
                    id: item.id,
                    name: item.name,
                    count,
                    to_grid: to.id,
                    to_x: state.drop.x,
                    to_y: state.drop.y,
                    rotated,
                    over: state.drop.over
                });
            }
            return;
        }

        const outside = !$(document.elementFromPoint(ev.clientX, ev.clientY)).closest('.panel').length;
        if (outside && this.drop_action) {
            this.send(this.drop_action, { grid: this.id, id: item.id, name: item.name, count });
        }
    }

    send(action, payload) {
        send_nui_callback(action, { ...this.data, ...payload }).catch((err) => {
            console.error(`[ItemGrid] Callback "${action}" failed:`, err);
        });
    }

    destroy() {
        tooltip.hide();
        super.destroy();
    }
}