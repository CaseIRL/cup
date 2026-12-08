/*
    Notes:
    A picture with a name and a line of text under it.
    Use it for characters, NPCs or vehicles. The picture is an image path or an emoji.
    Change the size with the portrait style slot.

    Example:
    { type = 'portrait', icon = '🧍', title = 'John Doe', sub = 'Mechanic, LS Customs' }
*/

import { Component } from '../../core/Component.js';
import { render_icon } from '../../utils/icon.js';

export class Portrait extends Component {
    constructor(d = {}) {
        super({ ...d, type: 'portrait' });

        this.$el = $(`
            <div class="c_portrait">
                <div class="portrait_image"></div>
                <div class="portrait_title"></div>
                <div class="portrait_sub"></div>
            </div>
        `);

        this.ready(d);
        this.state = {};
        this.update(d);
    }

    update(data = {}) {
        super.update(data);
        this.state = { ...this.state, ...data };

        if ('image' in data || 'icon' in data || 'title' in data) {
            render_icon(this.$el.children('.portrait_image'), this.state, (this.state.title || '?').slice(0, 1));
        }
        if ('title' in data) this.$el.children('.portrait_title').text(data.title || '');
        if ('sub' in data) this.$el.children('.portrait_sub').text(data.sub || '');
    }
}