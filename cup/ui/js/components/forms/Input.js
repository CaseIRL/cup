/*
    Notes:
    A text box. input can be 'text' (default), 'number', 'password' or 'textarea'.
    Only send value when you want to set the text yourself.
    Leave it out when refreshing a panel, or what the player typed is lost.

    Example:
    { type = 'input', id = 'name', label = 'Name', placeholder = 'Your name', on_action = function(data) print(data.value) end }
*/

import { Field } from './Field.js';

export class Input extends Field {
    constructor(d = {}) {
        super(d, 'input');

        this.kind = d.input || 'text';
        this.$input = this.kind === 'textarea'
            ? $('<textarea rows="3"></textarea>')
            : $('<input>').attr('type', this.kind);
        this.$input.attr({ autocomplete: 'off', spellcheck: 'false' });

        this.$el = $('<div class="c_field c_input"></div>').append(this.$label, this.$input);
        this.ready(d);
        this.set_label(d.label);
        this.configure(d);
        if ('value' in d) this.$input.val(d.value ?? '');

        this.$input.on('input', () => this.changed());
        this.$input.on('keydown', (e) => {
            if (e.key === 'Enter' && this.kind !== 'textarea') this.changed(true);
        });
    }

    configure(d) {
        ['placeholder', 'min', 'max', 'step', 'maxlength'].forEach((key) => {
            if (key in d) this.$input.attr(key, d[key]);
        });
        if ('readonly' in d) this.$input.prop('readonly', !!d.readonly);
        if ('disabled' in d) this.$input.prop('disabled', !!d.disabled);
    }

    get_value() {
        const v = this.$input.val();

        if (this.kind === 'number') {
            const n = parseFloat(v);
            return Number.isNaN(n) ? null : n;
        }

        return v;
    }

    update(data = {}) {
        super.update(data);
        this.configure(data);
        if ('value' in data) this.$input.val(data.value ?? '');
    }
}