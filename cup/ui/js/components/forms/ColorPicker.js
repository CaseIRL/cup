/*
    Notes:
    A colour picker field with a native colour input, hex readout/input, and optional preset swatches.
    Only send value when setting or updating the colour programmatically.

    Example:
    { type = 'color', id = 'accent', label = 'Accent Colour', value = '#3b82f6', swatches = { '#ef4444', '#22c55e', '#3b82f6', '#eab308' } }
*/

import { Field } from './Field.js';

const HEX_RE = /^#[0-9a-fA-F]{6}$/;

function normalize_hex(val, fallback = '#ffffff') {
    if (typeof val !== 'string') return fallback;
    const trimmed = val.trim();
    const with_hash = trimmed.startsWith('#') ? trimmed : `#${trimmed}`;
    return HEX_RE.test(with_hash) ? with_hash.toLowerCase() : fallback;
}

export class ColorPicker extends Field {
    constructor(d = {}) {
        super(d, 'color');

        this.$picker = $('<input type="color" class="color_input">');
        this.$hex = $('<input type="text" class="color_hex" maxlength="7" autocomplete="off" spellcheck="false">');
        this.$swatches = $('<div class="color_swatches"></div>');

        const $controls = $('<div class="color_controls"></div>').append(this.$picker, this.$hex);
        this.$el = $('<div class="c_field c_color"></div>').append(this.$label, $controls, this.$swatches);

        this.ready(d);
        this.set_label(d.label);
        this.configure(d);

        const initial = normalize_hex(d.value ?? '#ffffff');
        this.set_hex(initial, false);

        this.$picker.on('input', () => {
            this.set_hex(this.$picker.val(), true);
        });

        this.$hex.on('input', () => {
            const raw = this.$hex.val().trim();
            const candidate = raw.startsWith('#') ? raw : `#${raw}`;
            if (HEX_RE.test(candidate)) {
                this.$picker.val(candidate.toLowerCase());
                this.sync_swatches(candidate.toLowerCase());
                this.changed();
            }
        });

        this.$hex.on('change', () => {
            this.set_hex(normalize_hex(this.$hex.val(), this.get_value()), true);
        });

        this.$swatches.on('click', '.color_swatch', (e) => {
            if (this.$picker.prop('disabled')) return;
            const hex = $(e.currentTarget).attr('data-color');
            if (hex) this.set_hex(hex, true);
        });
    }

    configure(d) {
        if ('disabled' in d) {
            const disabled = !!d.disabled;
            this.$picker.prop('disabled', disabled);
            this.$hex.prop('disabled', disabled);
            this.$el.toggleClass('is_disabled', disabled);
        }
        if ('readonly' in d) {
            this.$hex.prop('readonly', !!d.readonly);
        }
        if ('swatches' in d) {
            this.set_swatches(d.swatches);
        }
    }

    set_swatches(list = []) {
        this.$swatches.empty();
        const items = Array.isArray(list) ? list : [];
        if (!items.length) {
            this.$swatches.hide();
            return;
        }
        this.$swatches.show();

        items.forEach((raw) => {
            const hex = normalize_hex(raw, null);
            if (!hex) return;
            const $btn = $('<button type="button" class="color_swatch"></button>')
                .attr('data-color', hex)
                .attr('title', hex)
                .css('background-color', hex);
            this.$swatches.append($btn);
        });

        this.sync_swatches(this.get_value());
    }

    sync_swatches(activeHex) {
        this.$swatches.find('.color_swatch').each((_, btn) => {
            const $btn = $(btn);
            $btn.toggleClass('is_active', $btn.attr('data-color') === activeHex);
        });
    }

    set_hex(hex, notify = false) {
        const normalized = normalize_hex(hex, '#ffffff');
        this.$picker.val(normalized);
        this.$hex.val(normalized);
        this.sync_swatches(normalized);
        if (notify) this.changed();
    }

    get_value() {
        return normalize_hex(this.$picker.val(), '#ffffff');
    }

    update(data = {}) {
        super.update(data);
        if ('label' in data) this.set_label(data.label);
        this.configure(data);
        if ('value' in data) this.set_hex(data.value, false);
    }
}