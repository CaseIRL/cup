/*
    Notes:
    The parent of every component. A new component should:
    1. call super(descriptor)
    2. build this.$el
    3. call this.ready(descriptor)
    It can then add update(data) to change in place, get_value() to add its value to the panel values,
    and filter(text) to react to a search box.
    A component that holds other components also adds find(id) and collect(values).
*/

import { apply_style, merge_style } from '../utils/style.js';

export class Component {
    constructor(descriptor = {}) {
        this.id = descriptor.id || '';
        this.type = descriptor.type || '';
        this.$el = null;
        this.style = {};
        this.applied_vars = [];
    }

    ready(descriptor = {}) {
        if (this.id) this.$el.attr('data-id', this.id);
        if (descriptor.class) this.$el.addClass(descriptor.class);
        if (descriptor.style) this.set_style(descriptor.style);
    }

    update(data = {}) {
        if (data.style) this.set_style(data.style);
    }

    get_value() {
        return undefined;
    }

    filter(text) {}

    get_panel() {
        return this.$el.closest('.panel').data('panel') || null;
    }

    append_to(container) {
        $(container).append(this.$el);
        return this;
    }

    destroy() {
        this.$el.off().remove();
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
}