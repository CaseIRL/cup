/*
    Notes:
    A crafting card: what it makes, what it needs and a Craft button.
    Each input has need (how many) and have (how many the player has).
    The button is switched off while anything is missing, set can_craft yourself to override that.
    Names and icons come from the item definitions. on_action receives data.recipe (the recipe id).
    Send new have numbers to refresh it. values = true also sends the panel values, for example an amount slider.

    Example:
    { type = 'recipe', id = 'bandage', time = 3, output = { name = 'bandage', count = 1 }, inputs = { { name = 'cloth', need = 2, have = 3 }, { name = 'herb', need = 1, have = 0 } }, on_action = function(data) print(data.recipe) end }
*/

import { Component } from '../../core/Component.js';
import { Button } from '../forms/Button.js';
import { render_icon } from '../../utils/icon.js';
import { resolve } from '../../utils/items.js';

export class Recipe extends Component {
    constructor(d = {}) {
        super({ ...d, type: 'recipe' });

        this.d = {};
        this.sig = '';

        this.$el = $(`
            <div class="c_recipe">
                <div class="recipe_head">
                    <div class="recipe_icon"></div>
                    <div class="recipe_title"></div>
                    <div class="recipe_count"></div>
                </div>
                <div class="recipe_inputs"></div>
                <div class="recipe_foot">
                    <span class="recipe_time"></span>
                </div>
            </div>
        `);

        this.button = new Button({ label: 'Craft' });
        this.$el.find('.recipe_foot').append(this.button.$el);

        this.ready(d);
        this.update(d);
    }

    update(data = {}) {
        super.update(data);
        this.d = { ...this.d, ...data };
        this.render();
    }

    render() {
        const { style, ...d } = this.d;
        const sig = JSON.stringify(d);
        if (sig === this.sig) return;
        this.sig = sig;

        const out = resolve({ ...(d.output || {}) });

        render_icon(this.$el.find('.recipe_icon'), out, String(out.label || out.name || '?').slice(0, 2));
        this.$el.find('.recipe_title').text(d.title || out.label || out.name || '');
        this.$el.find('.recipe_count').text(out.count > 1 ? `x${out.count}` : '');

        const $inputs = this.$el.find('.recipe_inputs').empty();
        let ok = true;

        (d.inputs || []).forEach((input) => {
            const it = resolve(input);
            const need = input.need ?? 1;
            const have = input.have ?? 0;
            const enough = have >= need;
            if (!enough) ok = false;

            const $icon = $('<span class="recipe_input_icon"></span>');
            render_icon($icon, it, String(it.label || it.name || '?').slice(0, 1));

            $inputs.append(
                $('<div class="recipe_input"></div>').append(
                    $icon,
                    $('<span class="recipe_input_name"></span>').text(it.label || it.name || ''),
                    $('<span class="recipe_input_qty"></span>')
                        .text(`${have}/${need}`)
                        .addClass(enough ? 'is_ok' : 'is_short')
                )
            );
        });

        this.$el.find('.recipe_time').text(d.time ? `${d.time}s` : '');

        const can = d.can_craft !== undefined ? d.can_craft : ok;
        this.button.update({
            label: d.label || 'Craft',
            disabled: !can,
            action: d.action || '',
            data: { ...(d.data || {}), recipe: this.id },
            values: d.values === true
        });
    }

    destroy() {
        this.button.destroy();
        super.destroy();
    }
}