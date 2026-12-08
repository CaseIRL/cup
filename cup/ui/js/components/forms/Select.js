/*
    Notes:
    A dropdown list. Options are plain texts or tables like { value = 1, label = 'Easy', icon = '🟢', disabled = false }.
    Without a value the first option is chosen. Give a placeholder to start with nothing chosen.
    It works with the keyboard: up and down move, enter chooses, escape closes.
    The list is drawn on top of everything, so a panel never cuts it off.

    Example:
    { type = 'select', id = 'mode', label = 'Difficulty', value = 'Normal', options = { 'Easy', 'Normal', 'Hard' }, on_action = function(data) print(data.value) end }
*/

import { Field } from './Field.js';

let current = null;

const close_current = () => { if (current) current.close(); };

$(document).on('mousedown', (e) => {
    if (current && !$(e.target).closest('.ui_dropdown, .c_select').length) current.close();
});

window.addEventListener('keydown', (e) => {
    if (current && e.key === 'Escape') {
        current.close();
        e.stopImmediatePropagation();
    }
}, true);

window.addEventListener('resize', close_current);
window.addEventListener('scroll', (e) => {
    if (current && !$(e.target).closest('.ui_dropdown').length) current.close();
}, true);

export class Select extends Field {
    constructor(d = {}) {
        super(d, 'select');

        this.options = [];
        this.index = -1;
        this.placeholder = d.placeholder || '';
        this.disabled = d.disabled === true;
        this.is_open = false;
        this.highlight_index = -1;
        this.$menu = null;

        this.$trigger = $(`
            <div class="select_trigger" tabindex="0" role="combobox" data-no_drag>
                <span class="select_text"></span>
                <span class="select_arrow">▾</span>
            </div>
        `);
        this.$text = this.$trigger.find('.select_text');

        this.$el = $('<div class="c_field c_select"></div>').append(this.$label, this.$trigger);

        this.ready(d);
        this.set_label(d.label);
        this.set_disabled(this.disabled);
        this.set_options(d.options, d.value);

        this.$trigger.on('click', () => (this.is_open ? this.close() : this.open()));
        this.$trigger.on('keydown', (e) => this.key(e));
        this.$trigger.on('blur', () => this.close());
    }

    set_options(options, value) {
        const keep = this.get_value();

        this.options = (Array.isArray(options) ? options : []).map((o) => (
            o && typeof o === 'object'
                ? { value: o.value, label: o.label ?? String(o.value), icon: o.icon || '', disabled: o.disabled === true }
                : { value: o, label: String(o), icon: '', disabled: false }
        ));

        this.set_value(value !== undefined ? value : keep);
    }

    set_value(value) {
        const found = this.options.findIndex((o) => value !== null && value !== undefined && String(o.value) === String(value));

        if (found >= 0) this.index = found;
        else this.index = this.placeholder ? -1 : (this.options.length ? 0 : -1);

        this.show();
    }

    get_value() {
        const o = this.options[this.index];
        return o ? o.value : null;
    }

    show() {
        const o = this.options[this.index];
        this.$text.text(o ? o.label : this.placeholder).toggleClass('is_placeholder', !o);
    }

    set_disabled(disabled) {
        this.disabled = !!disabled;
        this.$el.toggleClass('is_disabled', this.disabled);
        this.$trigger.attr('tabindex', this.disabled ? -1 : 0);
        if (this.disabled) this.close();
    }

    update(data = {}) {
        super.update(data);

        if ('placeholder' in data) {
            this.placeholder = data.placeholder || '';
            this.show();
        }
        if ('disabled' in data) this.set_disabled(data.disabled);

        if ('options' in data) this.set_options(data.options, data.value);
        else if ('value' in data) this.set_value(data.value);
    }

    open() {
        if (this.is_open || this.disabled || !this.options.length) return;
        close_current();

        this.$menu = $('<div class="ui_dropdown" role="listbox"></div>');

        this.options.forEach((o, i) => {
            const $o = $('<div class="dropdown_option" role="option"></div>')
                .attr('data-index', i)
                .toggleClass('is_selected', i === this.index)
                .toggleClass('is_disabled', o.disabled);

            if (o.icon) $o.append($('<span class="dropdown_icon"></span>').text(o.icon));
            $o.append($('<span class="dropdown_label"></span>').text(o.label));
            this.$menu.append($o);
        });

        this.$menu.on('mousedown', (e) => e.preventDefault());
        this.$menu.on('click', '.dropdown_option', (e) => this.choose(+$(e.currentTarget).attr('data-index')));
        this.$menu.on('mousemove', '.dropdown_option', (e) => this.highlight(+$(e.currentTarget).attr('data-index'), false));

        this.copy_vars();
        $('body').append(this.$menu);

        this.is_open = true;
        this.$el.addClass('is_open');
        current = this;

        this.position();
        this.highlight(this.index >= 0 ? this.index : this.next(-1, 1), true);
    }

    close() {
        if (!this.is_open) return;

        this.is_open = false;
        this.$el.removeClass('is_open');
        if (this.$menu) this.$menu.remove();
        this.$menu = null;
        if (current === this) current = null;
    }

    copy_vars() {
        const copy = (owner) => {
            if (!owner) return;
            owner.applied_vars.forEach((name) => {
                const el = owner.$el[0];
                this.$menu[0].style.setProperty(name, el.style.getPropertyValue(name));
            });
        };

        copy(this.get_panel());
        copy(this);
    }

    position() {
        const r = this.$trigger[0].getBoundingClientRect();
        const h = this.$menu.outerHeight();
        const below = window.innerHeight - r.bottom;
        const open_up = below < h + 8 && r.top > below;

        this.$menu.css({
            left: r.left,
            minWidth: r.width,
            top: open_up ? Math.max(4, r.top - h - 2) : r.bottom + 2
        });
    }

    choose(i) {
        const o = this.options[i];
        if (!o || o.disabled) return;

        this.index = i;
        this.show();
        this.close();
        this.$trigger.trigger('focus');
        this.changed(true);
    }

    next(from, dir) {
        for (let i = from + dir; i >= 0 && i < this.options.length; i += dir) {
            if (!this.options[i].disabled) return i;
        }
        return -1;
    }

    highlight(i, scroll = true) {
        if (!this.$menu || i < 0) return;

        this.highlight_index = i;
        this.$menu.children('.dropdown_option').each(function () {
            $(this).toggleClass('is_highlight', +$(this).attr('data-index') === i);
        });

        if (scroll) {
            const el = this.$menu.children('.dropdown_option')[i];
            if (el && el.scrollIntoView) el.scrollIntoView({ block: 'nearest' });
        }
    }

    key(e) {
        if (this.disabled) return;

        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
            e.preventDefault();
            const dir = e.key === 'ArrowDown' ? 1 : -1;

            if (!this.is_open) {
                this.open();
                return;
            }

            const n = this.next(this.highlight_index, dir);
            if (n >= 0) this.highlight(n);
        } else if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            if (!this.is_open) this.open();
            else this.choose(this.highlight_index);
        } else if (e.key === 'Tab') {
            this.close();
        }
    }

    destroy() {
        this.close();
        super.destroy();
    }
}