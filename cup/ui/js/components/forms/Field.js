/*
    Notes:
    The shared parent of input, select, toggle and slider.
    It gives them a label and runs on_action when the value changes, after a short pause (250ms) so typing doesnt spam.
    The function receives data.value (the new value), data.id and data.panel.
    The value is also in data.values.<id> when a button is set to send values.
*/

import { Component } from '../../core/Component.js';
import { send_nui_callback } from '../../utils/nui.js';

export class Field extends Component {
    constructor(d = {}, type = 'field') {
        super({ ...d, type });

        this.action = d.action || '';
        this.data = d.data || {};
        this.delay = d.delay ?? 250;
        this.timer = null;
        this.$label = $('<div class="field_label"></div>');
    }

    set_label(label) {
        this.$label.text(label || '').toggle(!!label);
    }

    changed(now = false) {
        clearTimeout(this.timer);
        if (!this.action) return;

        if (now) this.send();
        else this.timer = setTimeout(() => this.send(), this.delay);
    }

    send() {
        const panel = this.get_panel();

        send_nui_callback(this.action, {
            ...this.data,
            id: this.id,
            panel: panel ? panel.id : '',
            value: this.get_value()
        }).catch((err) => {
            console.error(`[${this.type}] Callback "${this.action}" failed:`, err);
        });
    }

    update(data = {}) {
        super.update(data);
        if ('label' in data) this.set_label(data.label);
        if ('action' in data) this.action = data.action || '';
        if ('data' in data) this.data = data.data || {};
        if ('delay' in data) this.delay = data.delay ?? 250;
    }

    destroy() {
        clearTimeout(this.timer);
        super.destroy();
    }
}