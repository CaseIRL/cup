/*
    Notes:
    An on / off switch. data.value is true or false.

    Example:
    { type = 'toggle', id = 'sound', label = 'Sound', value = true, on_action = function(data) print(data.value) end }
*/

import { Field } from './Field.js';

export class Toggle extends Field {
    constructor(d = {}) {
        super(d, 'toggle');

        this.$label = $('<span class="toggle_label"></span>');
        this.$input = $('<input type="checkbox">');

        this.$el = $('<label class="c_field c_toggle"></label>')
            .append(this.$input, $('<span class="toggle_box"></span>'), this.$label);

        this.ready(d);
        this.set_label(d.label);
        this.$input.prop('checked', d.value === true);

        this.$input.on('change', () => this.changed(true));
    }

    get_value() {
        return this.$input.is(':checked');
    }

    update(data = {}) {
        super.update(data);
        if ('value' in data) this.$input.prop('checked', data.value === true);
    }
}