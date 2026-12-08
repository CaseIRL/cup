/*
    Notes:
    A section title with a line on each side.
    Add align = 'left' to draw the line only after the text.

    Example:
    { type = 'heading', text = 'Vitals' }
*/

import { Component } from '../../core/Component.js';

export class Heading extends Component {
    constructor(d = {}) {
        super({ ...d, type: 'heading' });
        this.$el = $('<div class="c_heading"><span class="c_heading_text"></span></div>');
        this.ready(d);
        this.set_text(d.text);
        this.set_align(d.align);
    }

    set_text(text) {
        this.$el.children('.c_heading_text').text(text || '');
    }

    set_align(align) {
        this.$el.toggleClass('align_left', align === 'left');
    }

    update(data = {}) {
        super.update(data);
        if ('text' in data) this.set_text(data.text);
        if ('align' in data) this.set_align(data.align);
    }
}