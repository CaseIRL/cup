/*
    Notes:
    Puts components next to each other (row) or under each other (column). group is the same with direction = 'row' or 'column'.
    Each child can have grow = 1 to share the free space, grow = 0 to keep its size, or width, min_width and height.

    Example:
    { type = 'row', gap = '12px', align = 'center', children = {
        { type = 'portrait', icon = '🧍', title = 'John', grow = 0 },
        { type = 'kvp', rows = { { label = 'Job', value = 'Mechanic' } }, grow = 1 },
    } }
*/

import { Component } from '../../core/Component.js';
import { Region } from '../../core/Region.js';

export class Group extends Component {
    constructor(d = {}) {
        super({ ...d, type: d.type || 'group' });

        this.$el = $('<div class="c_group"></div>');
        this.region = new Region(this.$el);

        this.ready(d);
        this.configure({ direction: 'column', ...d });
        this.set_children(d.children);
    }

    configure(d) {
        if ('direction' in d) {
            this.$el.toggleClass('dir_row', d.direction === 'row').toggleClass('dir_column', d.direction !== 'row');
        }
        if ('gap' in d) this.$el.css('gap', d.gap || '');
        if ('align' in d) this.$el.css('align-items', d.align || '');
        if ('wrap' in d) this.$el.toggleClass('is_wrap', d.wrap === true);
    }

    set_children(list) {
        const children = Array.isArray(list) ? list : [];
        this.region.set(children);

        children.forEach((c, i) => {
            const comp = this.region.components.get(c.id || `${c.type}_${i}`);
            if (!comp) return;

            let flex = '';
            if (c.grow === 0) flex = '0 0 auto';
            else if (c.grow > 0) flex = `${c.grow} 1 0%`;

            comp.$el.css({
                flex,
                width: c.width || '',
                'min-width': c.min_width || '',
                height: c.height || ''
            });
        });
    }

    update(data = {}) {
        super.update(data);
        this.configure(data);
        if ('children' in data) this.set_children(data.children);
    }

    find(id) {
        return this.region.get(id);
    }

    collect(values) {
        this.region.collect(values);
    }

    destroy() {
        this.region.clear();
        super.destroy();
    }
}