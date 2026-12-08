/*
    Notes:
    Shows a bit of raw HTML. Use it when no other component fits.
    Only send HTML you trust, it is not cleaned.

    Example:
    { type = 'html', html = '<p>Hello <b>world</b></p>' }
*/

import { Component } from '../../core/Component.js';

export class Html extends Component {
    constructor(descriptor = {}) {
        super({ ...descriptor, type: 'html' });
        this.$el = $('<div class="c_html"></div>');
        this.ready(descriptor);
        this.set_html(descriptor.html);
    }

    set_html(html) {
        this.$el.html(html || '');
    }

    update(data = {}) {
        super.update(data);
        if ('html' in data) this.set_html(data.html);
    }
}