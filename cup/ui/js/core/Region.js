/*
    Notes:
    Holds a list of components (a panel body, a footer, a row or a tab) and keeps them up to date.
    When a new list arrives, components with the same id are updated in place instead of rebuilt, so typed text, scroll position and focus are kept.
*/

import { create_component } from './registry.js';

export class Region {
    constructor($el) {
        this.$el = $el;
        this.components = new Map();
        this.mode = 'html';
    }

    set(content) {
        if (Array.isArray(content)) {
            this.render(content);
            return;
        }

        this.clear();
        this.$el.html(content ?? '');
    }

    render(list) {
        if (this.mode !== 'components') {
            this.$el.empty();
            this.mode = 'components';
        }

        const next = new Map();

        list.forEach((d, i) => {
            const key = d.id || `${d.type}_${i}`;
            const existing = this.components.get(key);
            let comp;

            if (existing && existing.type === d.type) {
                existing.update(d);
                comp = existing;
                this.components.delete(key);
            } else {
                comp = create_component({ ...d, id: key });
                if (!comp) return;
            }

            next.set(key, comp);
        });

        this.components.forEach((c) => c.destroy());
        this.components = next;

        next.forEach((c) => this.$el.append(c.$el));
    }

    clear() {
        this.components.forEach((c) => c.destroy());
        this.components.clear();
        this.$el.empty();
        this.mode = 'html';
    }

    get(id) {
        if (this.components.has(id)) return this.components.get(id);

        for (const comp of this.components.values()) {
            const found = comp.find ? comp.find(id) : null;
            if (found) return found;
        }

        return null;
    }

    collect(values) {
        this.$el.find('input, select, textarea').each(function () {
            const $f = $(this);
            const key = $f.attr('name') || $f.attr('id');
            if (!key) return;

            if ($f.is(':checkbox')) values[key] = $f.is(':checked');
            else if ($f.is(':radio')) { if ($f.is(':checked')) values[key] = $f.val(); }
            else values[key] = $f.val();
        });

        this.components.forEach((c, key) => {
            const v = c.get_value();
            if (v !== undefined) values[key] = v;
            if (c.collect) c.collect(values);
        });

        return values;
    }
}