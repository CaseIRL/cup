/*
    Notes:
    A button. When it is clicked its on_action function runs.
    should_close = true closes the panel the button is in.
    values = true sends everything typed or chosen in the panel along with the click (data.values).
    data = { ... } adds your own extra information to what on_action receives.

    Example:
    { type = 'button', label = 'Buy', should_close = true, values = true, on_action = function(data) print(data.values.qty) end }
*/

import { Component } from '../../core/Component.js';
import { send_nui_callback } from '../../utils/nui.js';

export class Button extends Component {
    constructor(options = {}) {
        super({ ...options, type: 'button' });

        this.label = options.label || '';
        this.disabled = options.disabled === true;
        this.global = options.global !== false;
        this.on_click = options.on_click || null;
        this.action = options.action || '';
        this.data = options.data || {};
        this.should_close = options.should_close === true;
        this.include_values = options.values === true;

        this.$el = $('<button type="button"></button>');
        this.$el.toggleClass('btn', this.global);

        this.$el.on('click', (e) => {
            if (this.disabled) return;
            if (this.on_click) this.on_click(e, this);
            this.run_action();
        });

        this.ready(options);
        this.set_label(this.label);
        this.set_disabled(this.disabled);
    }

    run_action() {
        const panel = this.get_panel();

        if (!this.action) {
            if (this.should_close && panel) panel.close();
            return;
        }

        const payload = { ...this.data };
        if (this.include_values && panel) payload.values = panel.get_values();

        // read everything first, then close (close empties the panel)
        if (this.should_close && panel) panel.close();

        send_nui_callback(this.action, payload).catch((err) => {
            console.error(`[Button] Callback "${this.action}" failed:`, err);
        });
    }

    update(data = {}) {
        super.update(data);
        if ('label' in data) this.set_label(data.label);
        if ('disabled' in data) this.set_disabled(data.disabled);
        if ('action' in data) this.action = data.action || '';
        if ('data' in data) this.data = data.data || {};
        if ('should_close' in data) this.should_close = data.should_close === true;
        if ('values' in data) this.include_values = data.values === true;
    }

    set_label(label) {
        this.label = label || '';
        this.$el.text(this.label);
    }

    set_disabled(disabled) {
        this.disabled = !!disabled;
        this.$el.prop('disabled', this.disabled);
    }
}