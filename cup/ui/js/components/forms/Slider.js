/*
    Notes:
    A slider for amounts or volume. data.value is a number.

    Example:
    { type = 'slider', id = 'qty', label = 'Amount', min = 1, max = 10, value = 1, unit = '' }
*/

import { Field } from './Field.js';

export class Slider extends Field {
    constructor(d = {}) {
        super(d, 'slider');

        this.unit = d.unit || '';
        this.$value = $('<span class="slider_value"></span>');
        this.$input = $('<input type="range">');

        this.$el = $('<div class="c_field c_slider"></div>').append(
            $('<div class="slider_head"></div>').append(this.$label, this.$value),
            this.$input
        );

        this.ready(d);
        this.set_label(d.label);
        this.configure({ min: 0, max: 100, step: 1, ...d });
        if ('value' in d) this.$input.val(d.value);
        this.show_value();

        this.$input.on('input', () => {
            this.show_value();
            this.changed();
        });
    }

    configure(d) {
        ['min', 'max', 'step'].forEach((key) => {
            if (key in d) this.$input.attr(key, d[key]);
        });
        if ('unit' in d) this.unit = d.unit || '';
    }

    show_value() {
        this.$value.text(`${this.$input.val()}${this.unit}`);
    }

    get_value() {
        return Number(this.$input.val());
    }

    update(data = {}) {
        super.update(data);
        this.configure(data);
        if ('value' in data) this.$input.val(data.value);
        this.show_value();
    }
}