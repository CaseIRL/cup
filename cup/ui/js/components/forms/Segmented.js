/*
    Notes:
    Single-choice option group rendered as segmented buttons, chips, or radio items.
    options can be strings or { value, label, disabled } objects.

    Example:
    { type = 'segmented', id = 'mode', label = 'Mode', variant = 'segmented', value = 'normal', options = { 'easy', 'normal', 'hard' } }
*/

import { Field } from './Field.js';

function normalize_option(opt) {
    if (opt && typeof opt === 'object') {
        const val = opt.value ?? opt.id ?? opt.label ?? '';
        return {
            value: String(val),
            label: opt.label ?? String(val),
            disabled: !!opt.disabled
        };
    }
    const str = String(opt ?? '');
    return { value: str, label: str, disabled: false };
}

export class Segmented extends Field {
    constructor(d = {}) {
        super(d, 'segmented');

        this.variant = d.variant || 'segmented';
        this.value = d.value !== undefined && d.value !== null ? String(d.value) : null;
        this.options = [];

        this.$group = $('<div class="segmented_group" role="radiogroup"></div>');
        this.$el = $('<div class="c_field c_segmented"></div>').append(this.$label, this.$group);

        this.ready(d);
        this.set_label(d.label);
        this.configure(d);
        this.sync_active();

        this.$group.on('click', '.segmented_option', (e) => {
            if (this.$el.hasClass('is_disabled')) return;
            const $btn = $(e.currentTarget);
            if ($btn.prop('disabled') || $btn.hasClass('is_disabled')) return;

            const next = $btn.attr('data-value');
            if (next === undefined) return;
            this.set_value(next, true);
        });
    }

    configure(d) {
        if ('variant' in d) {
            this.variant = d.variant || 'segmented';
            this.$el
                .removeClass('is_segmented is_chips is_radio')
                .addClass(`is_${this.variant}`);
        }
        if ('options' in d) {
            this.set_options(d.options || []);
        }
        if ('disabled' in d) {
            const disabled = !!d.disabled;
            this.$el.toggleClass('is_disabled', disabled);
            this.sync_disabled();
        }
    }

    set_options(list = []) {
        const items = Array.isArray(list) ? list : [];
        this.options = items.map(normalize_option);
        this.$group.empty();

        this.options.forEach((opt) => {
            const $btn = $('<button type="button" class="segmented_option" role="radio"></button>')
                .attr('data-value', opt.value)
                .toggleClass('is_disabled', opt.disabled);

            if (this.variant === 'radio') {
                $btn.append(
                    $('<span class="segmented_dot"></span>'),
                    $('<span class="segmented_text"></span>').text(opt.label)
                );
            } else {
                $btn.text(opt.label);
            }

            this.$group.append($btn);
        });

        if (this.value === null && this.options.length) {
            const first_enabled = this.options.find((o) => !o.disabled);
            if (first_enabled) this.value = first_enabled.value;
        }

        this.sync_active();
        this.sync_disabled();
    }

    sync_disabled() {
        const group_disabled = this.$el.hasClass('is_disabled');
        this.$group.find('.segmented_option').each((_, el) => {
            const $el = $(el);
            const itemDisabled = group_disabled || $el.hasClass('is_disabled');
            $el.prop('disabled', itemDisabled);
        });
    }

    sync_active() {
        this.$group.find('.segmented_option').each((_, el) => {
            const $el = $(el);
            const active = $el.attr('data-value') === this.value;
            $el.toggleClass('is_active', active).attr('aria-checked', active ? 'true' : 'false');
        });
    }

    set_value(val, notify = false) {
        const next = val !== undefined && val !== null ? String(val) : null;
        const changed = next !== this.value;
        this.value = next;
        this.sync_active();
        if (notify && changed) this.changed();
    }

    get_value() {
        return this.value;
    }

    update(data = {}) {
        super.update(data);
        if ('label' in data) this.set_label(data.label);
        this.configure(data);
        if ('value' in data) this.set_value(data.value, false);
    }
}