/*
    Notes:
    Multi-select checkbox list for permissions, filters, or selecting multiple options.
    options can be strings or { value, label, sub, disabled } objects.
    get_value() returns an array of selected values.

    Example:
    { type = 'checkbox_list', id = 'perms', label = 'Permissions', value = { 'garage' }, options = { { value = 'garage', label = 'Garage' }, { value = 'safe', label = 'Safe' } } }
*/

import { Field } from './Field.js';

function normalize_option(opt) {
    if (opt && typeof opt === 'object') {
        const val = opt.value ?? opt.id ?? opt.label ?? '';
        return {
            value: String(val),
            label: opt.label ?? String(val),
            sub: opt.sub ?? '',
            disabled: !!opt.disabled
        };
    }
    const str = String(opt ?? '');
    return { value: str, label: str, sub: '', disabled: false };
}

function normalize_values(val) {
    if (!Array.isArray(val)) return [];
    const seen = new Set();
    const out = [];
    val.forEach((v) => {
        if (v === undefined || v === null) return;
        const s = String(v);
        if (!seen.has(s)) {
            seen.add(s);
            out.push(s);
        }
    });
    return out;
}

export class CheckboxList extends Field {
    constructor(d = {}) {
        super(d, 'checkbox_list');

        this.values = normalize_values(d.value);
        this.options = [];

        this.$list = $('<div class="checkbox_list" role="group"></div>');
        this.$el = $('<div class="c_field c_checkbox_list"></div>').append(this.$label, this.$list);

        this.ready(d);
        this.set_label(d.label);
        this.configure(d);
        this.sync_checked();

        this.$list.on('click', '.checkbox_item', (e) => {
            if (this.$el.hasClass('is_disabled')) return;
            const $item = $(e.currentTarget);
            if ($item.hasClass('is_disabled')) return;

            const val = $item.attr('data-value');
            if (val === undefined) return;
            this.toggle_value(val, true);
        });
    }

    configure(d) {
        if ('options' in d) {
            this.set_options(d.options || []);
        }
        if ('disabled' in d) {
            this.$el.toggleClass('is_disabled', !!d.disabled);
            this.sync_disabled();
        }
    }

    set_options(list = []) {
        const items = Array.isArray(list) ? list : [];
        this.options = items.map(normalize_option);
        this.$list.empty();

        this.options.forEach((opt) => {
            const $box = $('<span class="checkbox_box"><span class="checkbox_tick">✓</span></span>');
            const $text_wrap = $('<span class="checkbox_text"></span>').append(
                $('<span class="checkbox_label"></span>').text(opt.label)
            );
            if (opt.sub) {
                $text_wrap.append($('<span class="checkbox_sub"></span>').text(opt.sub));
            }

            const $item = $('<button type="button" class="checkbox_item"></button>')
                .attr('data-value', opt.value)
                .toggleClass('is_disabled', opt.disabled)
                .append($box, $text_wrap);

            this.$list.append($item);
        });

        this.sync_checked();
        this.sync_disabled();
    }

    sync_disabled() {
        const group_disabled = this.$el.hasClass('is_disabled');
        this.$list.find('.checkbox_item').each((_, el) => {
            const $el = $(el);
            const itemDisabled = group_disabled || $el.hasClass('is_disabled');
            $el.prop('disabled', itemDisabled);
        });
    }

    sync_checked() {
        const active_set = new Set(this.values);
        this.$list.find('.checkbox_item').each((_, el) => {
            const $el = $(el);
            const checked = active_set.has($el.attr('data-value'));
            $el.toggleClass('is_checked', checked).attr('aria-pressed', checked ? 'true' : 'false');
        });
    }

    toggle_value(val, notify = false) {
        const s = String(val);
        const idx = this.values.indexOf(s);
        if (idx === -1) {
            this.values = [...this.values, s];
        } else {
            this.values = this.values.filter((v) => v !== s);
        }
        this.sync_checked();
        if (notify) this.changed();
    }

    set_value(vals = [], notify = false) {
        this.values = normalize_values(vals);
        this.sync_checked();
        if (notify) this.changed();
    }

    get_value() {
        return [...this.values];
    }

    update(data = {}) {
        super.update(data);
        if ('label' in data) this.set_label(data.label);
        this.configure(data);
        if ('value' in data) this.set_value(data.value, false);
    }
}