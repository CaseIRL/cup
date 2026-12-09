/*
    Notes:
    Collapsible sections for long settings or stat screens.
    Each item in sections can have: id, title, open, disabled, children.
    multiple: true allows several sections open at once; false closes others when one opens.

    Example:
    { type = 'accordion', id = 'sec', multiple = true, sections = { { id = 'a', title = 'General', open = true, children = { ... } } } }
*/

import { Component } from '../../core/Component.js';
import { create_component } from '../../core/registry.js';

export class Accordion extends Component {
    constructor(d = {}) {
        super({ ...d, type: 'accordion' });

        this.multiple = d.multiple ?? true;
        this.items = [];

        this.$el = $('<div class="c_accordion"></div>');

        this.ready(d);
        this.set_sections(d.sections || []);

        this.$el.on('click', '.accordion_header', (e) => {
            const $header = $(e.currentTarget);
            const $section = $header.closest('.accordion_section');
            if ($section.hasClass('is_disabled') || this.$el.hasClass('is_disabled')) return;

            const idx = Number($section.attr('data-index'));
            const entry = this.items[idx];
            if (!entry) return;

            this.toggle(idx, !entry.open);
        });
    }

    build_children(list = []) {
        const built = [];
        (Array.isArray(list) ? list : []).forEach((desc) => {
            const comp = create_component(desc);
            if (comp) built.push(comp);
        });
        return built;
    }

    set_sections(sections = []) {
        this.clear_children();
        this.$el.empty();

        const list = Array.isArray(sections) ? sections : [];
        this.items = list.map((sec, idx) => {
            const open = !!(sec.open ?? sec.default_open ?? false);
            const disabled = !!sec.disabled;
            const children = this.build_children(sec.children || []);

            const $arrow = $('<span class="accordion_arrow">▸</span>');
            const $title = $('<span class="accordion_title"></span>').text(sec.title ?? sec.label ?? '');
            const $header = $('<button type="button" class="accordion_header"></button>').append($title, $arrow);

            const $body_inner = $('<div class="accordion_body_inner"></div>');
            children.forEach((child) => $body_inner.append(child.$el));

            const $body = $('<div class="accordion_body"></div>').append($body_inner);
            const $section = $('<div class="accordion_section"></div>')
                .attr('data-index', idx)
                .toggleClass('is_open', open)
                .toggleClass('is_disabled', disabled)
                .append($header, $body);

            if (sec.id) $section.attr('data-section-id', sec.id);

            $header.attr('aria-expanded', open ? 'true' : 'false');
            this.$el.append($section);

            return {
                id: sec.id || '',
                open,
                disabled,
                children,
                $section,
                $header
            };
        });
    }

    toggle(index, nextOpen) {
        const target = this.items[index];
        if (!target) return;

        if (!this.multiple && nextOpen) {
            this.items.forEach((item, i) => {
                if (i !== index) this.set_section_open(i, false);
            });
        }

        this.set_section_open(index, nextOpen);
    }

    set_section_open(index, open) {
        const item = this.items[index];
        if (!item) return;

        const next = !!open;
        item.open = next;
        item.$section.toggleClass('is_open', next);
        item.$header.attr('aria-expanded', next ? 'true' : 'false');
    }

    find(id) {
        for (const item of this.items) {
            for (const child of item.children) {
                if (child.id === id) return child;
                if (typeof child.find === 'function') {
                    const found = child.find(id);
                    if (found) return found;
                }
            }
        }
        return null;
    }

    collect(values = {}) {
        this.items.forEach((item) => {
            item.children.forEach((child) => {
                if (typeof child.collect === 'function') {
                    child.collect(values);
                } else if (child.id && typeof child.get_value === 'function') {
                    const v = child.get_value();
                    if (v !== undefined) values[child.id] = v;
                }
            });
        });
        return values;
    }

    update(data = {}) {
        super.update(data);
        if ('multiple' in data) this.multiple = !!data.multiple;
        if ('disabled' in data) this.$el.toggleClass('is_disabled', !!data.disabled);
        if ('sections' in data) this.set_sections(data.sections || []);
    }

    clear_children() {
        this.items.forEach((item) => {
            item.children.forEach((child) => {
                if (typeof child.destroy === 'function') child.destroy();
            });
        });
        this.items = [];
    }

    destroy() {
        this.clear_children();
        super.destroy();
    }
}