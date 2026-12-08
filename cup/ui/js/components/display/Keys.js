/*
    Notes:
    Shows which keys do what, like [E] Interact.

    Example:
    { type = 'keys', keys = { { key = 'E', label = 'Interact' }, { key = 'G', label = 'Cancel' } } }
*/

import { Component } from '../../core/Component.js';

export class Keys extends Component {
    constructor(d = {}) {
        super({ ...d, type: 'keys' });
        this.$el = $('<div class="c_keys"></div>');
        this.ready(d);
        this.set_keys(d.keys);
    }

    set_keys(keys) {
        this.$el.empty();

        (Array.isArray(keys) ? keys : []).forEach((k) => {
            this.$el.append(
                $('<span class="key_item"></span>').append(
                    $('<span class="key_cap"></span>').text(k.key || ''),
                    $('<span class="key_label"></span>').text(k.label || '')
                )
            );
        });
    }

    update(data = {}) {
        super.update(data);
        if ('keys' in data) this.set_keys(data.keys);
    }
}