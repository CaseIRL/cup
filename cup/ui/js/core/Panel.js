/*
    Notes:
    One panel on screen: a header with a title and close button, a body and a footer.
    The body and footer take a list of components.
    A modal is a panel with modal = true: centered, with a dimmed backdrop.
    Options: movable, closable, header, default_pos, style, on_close, modal, backdrop_close, input, escape.
    input = false makes a HUD style panel that never takes the mouse. escape = false stops Escape closing it.

    Example:
    cup.open('shop', {
        title = 'Shop',
        options = { default_pos = { top = 60, left = 60 } },
        body = { { type = 'html', html = '<p>Welcome</p>' } },
        footer = { { type = 'button', label = 'Close', should_close = true } },
    })
*/

import { apply_style, merge_style } from '../utils/style.js';
import { Button } from '../components/forms/Button.js';
import { Region } from './Region.js';

export class Panel {
    constructor(id, options = {}) {
        this.id = id;
        this.modal = options.modal === true;
        this.backdrop_close = options.backdrop_close === true;
        this.target = options.focus || this.modal ? '#ui_focus' : '#ui_main';
        this.movable = this.modal ? false : options.movable !== false;
        this.closable = options.closable !== false;
        this.has_header = options.header !== false;
        this.default_pos = options.default_pos || { top: 60, left: 60 };
        this.title = options.title || '';
        this.on_close = options.on_close || null;
        this.input = options.input !== false;
        this.escape = options.escape !== false;
        this.on_state = options.on_state || null;
        this.style = {};
        this.applied_vars = [];
        this.is_open = false;

        this.$el = $(`
            <div id="${this.id}" class="panel" style="display: none;">
                <div class="panel_header">
                    <span class="panel_title"></span>
                </div>
                <div class="panel_body"></div>
                <div class="panel_footer"></div>
            </div>
        `);

        this.$header = this.$el.find('.panel_header');
        this.$title = this.$el.find('.panel_title');
        this.$body = this.$el.find('.panel_body');
        this.$footer = this.$el.find('.panel_footer');

        this.body = new Region(this.$body);
        this.footer = new Region(this.$footer);

        this.$el.data('panel', this);

        this.close_btn = new Button({
            label: 'X',
            class: 'panel_close',
            global: false,
            on_click: () => this.close()
        });
        this.$close = this.close_btn.$el;
        this.$header.append(this.$close);

        this.set_title(this.title);
        this.set_header(this.has_header);
        this.set_closable(this.closable);
        this.set_movable(this.movable);

        if (options.style) this.set_style(options.style);

        if (this.modal) {
            this.$el.addClass('is_modal');
            this.$backdrop = $('<div class="panel_backdrop" style="display: none;"></div>');
            this.$backdrop.on('mousedown', () => { if (this.backdrop_close) this.close(); });
            $(this.target).append(this.$backdrop);
        }

        $(this.target).append(this.$el);

        if (!this.modal) this.load_position();
        this.init_drag();
    }

    open(title, body) {
        if (title !== undefined) this.set_title(title);
        if (body !== undefined) this.set_body(body);
        if (this.$backdrop) this.$backdrop.show();
        this.$el.show();
        this.is_open = true;
        if (this.on_state) this.on_state(this);
    }

    close(silent = false) {
        if (!this.is_open) return;

        this.is_open = false;
        this.$el.hide();
        if (this.$backdrop) this.$backdrop.hide();
        this.body.clear();
        this.footer.clear();

        if (!silent && this.on_close) this.on_close(this);
        if (this.on_state) this.on_state(this);
    }

    destroy() {
        $(document).off(`mousemove.${this.id} mouseup.${this.id}`);
        this.body.clear();
        this.footer.clear();
        this.close_btn.destroy();
        if (this.$backdrop) this.$backdrop.remove();
        this.$el.remove();
    }

    apply(data = {}) {
        if ('title' in data) this.set_title(data.title);
        if ('body' in data) this.set_body(data.body);
        if ('footer' in data) this.set_footer(data.footer);

        if (data.components) {
            Object.entries(data.components).forEach(([key, d]) => this.update_component(key, d));
        }
    }

    set_title(title) {
        this.title = title || '';
        this.$title.text(this.title);
    }

    set_body(content) { this.body.set(content); }
    set_footer(content) { this.footer.set(content); }

    get_component(id) {
        return this.body.get(id) || this.footer.get(id);
    }

    update_component(id, data) {
        const comp = this.get_component(id);
        if (comp) comp.update(data);
        return comp;
    }

    get_values() {
        const values = {};
        this.body.collect(values);
        this.footer.collect(values);
        return values;
    }

    set_header(show) {
        this.has_header = !!show;
        this.$header.toggle(this.has_header);
    }

    set_closable(closable) {
        this.closable = !!closable;
        this.$close.toggle(this.closable);
    }

    set_movable(movable) {
        this.movable = !!movable;
        this.$el.toggleClass('is_fixed', !this.movable);
    }

    set_position(top, left) {
        this.$el.css({ top: `${top}px`, left: `${left}px` });
    }

    set_style(style) {
        this.style = merge_style(this.style, style);
        this.render_style();
    }

    replace_style(style = {}) {
        this.style = merge_style({}, style);
        this.render_style();
    }

    reset_style() {
        this.style = {};
        this.render_style();
    }

    render_style() {
        const el = this.$el[0];
        this.applied_vars.forEach((name) => el.style.removeProperty(name));
        this.applied_vars = apply_style(el, this.style);
    }

    init_drag() {
        let is_dragging = false;
        let offset_x = 0;
        let offset_y = 0;

        this.$el.on('mousedown', (e) => {
            if (!this.movable) return;
            if ($(e.target).closest('button, input, textarea, select, a, [data-no_drag]').length) return;

            is_dragging = true;
            this.$el.addClass('is_dragging');

            const pos = this.$el.offset();
            offset_x = e.clientX - pos.left;
            offset_y = e.clientY - pos.top;
        });

        $(document).on(`mousemove.${this.id}`, (e) => {
            if (!is_dragging) return;
            this.set_position(e.clientY - offset_y, e.clientX - offset_x);
        });

        $(document).on(`mouseup.${this.id}`, () => {
            if (!is_dragging) return;
            is_dragging = false;
            this.$el.removeClass('is_dragging');
            this.save_position();
        });
    }

    save_position() {
        const pos = {
            top: parseInt(this.$el.css('top'), 10),
            left: parseInt(this.$el.css('left'), 10)
        };
        localStorage.setItem(`panel_pos_${this.id}`, JSON.stringify(pos));
    }

    load_position() {
        const saved = localStorage.getItem(`panel_pos_${this.id}`);
        const pos = saved ? JSON.parse(saved) : this.default_pos;
        this.set_position(pos.top, pos.left);
    }

    reset_position() {
        localStorage.removeItem(`panel_pos_${this.id}`);
        this.set_position(this.default_pos.top, this.default_pos.left);
    }
}