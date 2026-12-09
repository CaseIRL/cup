/*
    Notes:
    PIN and code keypad for banks, doors, and safes.
    Supports `length` (max digits), `masked` (boolean), `value` (string), `clear_on_submit` (boolean).
    Pressing Submit (or hitting max length when auto_submit is true) triggers `action` with `{ value }`.

    Example:
    { type = 'keypad', id = 'vault_pin', label = 'Vault Code', length = 4, masked = true, action = 'dev_value' }
*/

import { Field } from './Field.js';

function sanitize_digits(val, maxLen) {
    const digits = String(val ?? '').replace(/\D+/g, '');
    return maxLen > 0 ? digits.slice(0, maxLen) : digits;
}

export class Keypad extends Field {
    constructor(d = {}) {
        super(d, 'keypad');

        this.max_length = Math.max(1, Number(d.length) || 4);
        this.masked = !!d.masked;
        this.auto_submit = !!d.auto_submit;
        this.clear_on_submit = d.clear_on_submit !== undefined ? !!d.clear_on_submit : false;
        this.code = sanitize_digits(d.value, this.max_length);

        this.$screen = $('<div class="c_keypad_screen" aria-live="polite"></div>');
        this.$display = $('<span class="c_keypad_value"></span>');
        this.$backspace = $('<button type="button" class="c_keypad_back" aria-label="Backspace">⌫</button>');
        this.$screen.append(this.$display, this.$backspace);

        this.$grid = $('<div class="c_keypad_grid" role="group"></div>');
        const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'CLR', '0', 'OK'];

        keys.forEach((k) => {
            const isClr = k === 'CLR';
            const isOk = k === 'OK';
            const $btn = $('<button type="button" class="c_keypad_key"></button>')
                .attr('data-key', k)
                .toggleClass('is_clear', isClr)
                .toggleClass('is_submit', isOk)
                .text(k);
            this.$grid.append($btn);
        });

        this.$el = $('<div class="c_field c_keypad"></div>').append(this.$label, this.$screen, this.$grid);

        this.ready(d);
        this.set_label(d.label);
        this.configure(d);
        this.render_screen();

        this.$grid.on('click', '.c_keypad_key', (e) => {
            if (this.$el.hasClass('is_disabled')) return;
            const key = $(e.currentTarget).attr('data-key');
            if (!key) return;

            if (key === 'CLR') {
                this.clear(true);
            } else if (key === 'OK') {
                this.submit();
            } else {
                this.push_digit(key, true);
            }
        });

        this.$backspace.on('click', () => {
            if (this.$el.hasClass('is_disabled')) return;
            this.pop_digit(true);
        });
    }

    configure(d) {
        if ('length' in d) {
            this.max_length = Math.max(1, Number(d.length) || 4);
            this.code = this.code.slice(0, this.max_length);
        }
        if ('masked' in d) {
            this.masked = !!d.masked;
        }
        if ('auto_submit' in d) {
            this.auto_submit = !!d.auto_submit;
        }
        if ('clear_on_submit' in d) {
            this.clear_on_submit = !!d.clear_on_submit;
        }
        if ('disabled' in d) {
            const disabled = !!d.disabled;
            this.$el.toggleClass('is_disabled', disabled);
            this.$grid.find('.c_keypad_key').prop('disabled', disabled);
            this.$backspace.prop('disabled', disabled);
        }
    }

    push_digit(digit, notify = false) {
        const clean = String(digit).replace(/\D+/g, '').slice(0, 1);
        if (!clean) return;
        if (this.code.length >= this.max_length) return;

        this.code += clean;
        this.render_screen();
        if (notify) this.changed();

        if (this.auto_submit && this.code.length === this.max_length) {
            this.submit();
        }
    }

    pop_digit(notify = false) {
        if (!this.code.length) return;
        this.code = this.code.slice(0, -1);
        this.render_screen();
        if (notify) this.changed();
    }

    clear(notify = false) {
        if (!this.code.length) return;
        this.code = '';
        this.render_screen();
        if (notify) this.changed();
    }

    submit() {
        const payload = { value: this.code };
        this.trigger('action', payload);
        if (this.clear_on_submit) {
            this.clear(false);
        }
    }

    render_screen() {
        if (!this.code.length) {
            this.$display.text('----').addClass('is_empty');
            return;
        }

        this.$display.removeClass('is_empty');
        this.$display.text(this.masked ? '•'.repeat(this.code.length) : this.code);
    }

    set_value(val = '', notify = false) {
        this.code = sanitize_digits(val, this.max_length);
        this.render_screen();
        if (notify) this.changed();
    }

    get_value() {
        return this.code;
    }

    update(data = {}) {
        super.update(data);
        if ('label' in data) this.set_label(data.label);
        this.configure(data);
        if ('value' in data) this.set_value(data.value, false);
        this.render_screen();
    }

    destroy() {
        this.$grid.off('click');
        this.$backspace.off('click');
        super.destroy();
    }
}