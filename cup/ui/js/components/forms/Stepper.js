/*
    Notes:
    A numeric stepper with - and + buttons and a direct number input.
    Clamps to min/max when provided, steps by step (default 1), and calls this.changed().

    Example:
    { type = 'stepper', id = 'qty', label = 'Quantity', min = 1, max = 50, step = 1, value = 1 }
*/

import { Field } from './Field.js';

function precision_from_step(step) {
    const s = String(step);
    const idx = s.indexOf('.');
    return idx === -1 ? 0 : s.length - idx - 1;
}

export class Stepper extends Field {
    constructor(d = {}) {
        super(d, 'stepper');

        this.min = d.min ?? null;
        this.max = d.max ?? null;
        this.step = d.step ?? 1;
        this.precision = precision_from_step(this.step);

        this.$dec = $('<button type="button" class="stepper_btn stepper_dec" aria-label="Decrease">−</button>');
        this.$input = $('<input type="number" class="stepper_input" autocomplete="off">');
        this.$inc = $('<button type="button" class="stepper_btn stepper_inc" aria-label="Increase">+</button>');

        const $box = $('<div class="stepper_box"></div>').append(this.$dec, this.$input, this.$inc);
        this.$el = $('<div class="c_field c_stepper"></div>').append(this.$label, $box);

        this.ready(d);
        this.set_label(d.label);
        this.configure(d);

        const initial = this.clamp(d.value ?? this.min ?? 0);
        this.set_raw(initial, false);

        this.$dec.on('click', () => this.step_by(-1));
        this.$inc.on('click', () => this.step_by(1));

        this.$input.on('input', () => {
            const val = this.parse_input();
            if (val !== null) {
                this.sync_buttons(this.clamp(val));
                this.changed();
            }
        });

        this.$input.on('change', () => {
            this.set_raw(this.get_value(), true);
        });

        this.$input.on('keydown', (e) => {
            if (e.key === 'Enter') {
                this.set_raw(this.get_value(), true);
                this.changed(true);
            }
        });
    }

    configure(d) {
        if ('min' in d) this.min = d.min ?? null;
        if ('max' in d) this.max = d.max ?? null;
        if ('step' in d) {
            this.step = d.step ?? 1;
            this.precision = precision_from_step(this.step);
        }
        if ('disabled' in d) {
            const disabled = !!d.disabled;
            this.$dec.prop('disabled', disabled);
            this.$inc.prop('disabled', disabled);
            this.$input.prop('disabled', disabled);
            this.$el.toggleClass('is_disabled', disabled);
        }
        if ('readonly' in d) {
            this.$input.prop('readonly', !!d.readonly);
        }
        this.sync_buttons(this.get_value());
    }

    round(num) {
        const factor = Math.pow(10, this.precision);
        return Math.round(num * factor) / factor;
    }

    clamp(num) {
        let out = this.round(num);
        if (this.min !== null && out < this.min) out = this.min;
        if (this.max !== null && out > this.max) out = this.max;
        return this.round(out);
    }

    parse_input() {
        const v = this.$input.val();
        if (v === '' || v === '-' || v === '.') return null;
        const n = parseFloat(v);
        return Number.isNaN(n) ? null : n;
    }

    sync_buttons(val) {
        const disabled = !!this.$input.prop('disabled');
        this.$dec.prop('disabled', disabled || (this.min !== null && val <= this.min));
        this.$inc.prop('disabled', disabled || (this.max !== null && val >= this.max));
    }

    step_by(dir) {
        const current = this.get_value();
        this.set_raw(current + dir * this.step, true);
    }

    set_raw(val, notify = false) {
        const clamped = this.clamp(val);
        this.$input.val(clamped);
        this.sync_buttons(clamped);
        if (notify) this.changed();
    }

    get_value() {
        const parsed = this.parse_input();
        if (parsed === null) {
            return this.clamp(this.min ?? 0);
        }
        return this.clamp(parsed);
    }

    update(data = {}) {
        super.update(data);
        if ('label' in data) this.set_label(data.label);
        this.configure(data);
        if ('value' in data) this.set_raw(data.value, false);
    }
}