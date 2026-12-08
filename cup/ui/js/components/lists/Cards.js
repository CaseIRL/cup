/*
    Notes:
    A grid of cards, made for stores (products, vehicles, properties).
    It works like list: on_action gets data.item, and select and menu work the same.
    item = 'bread' takes the name, icon and tooltip from the item definitions.
    columns is optional, without it as many cards fit as there is room for.

    Example:
    { type = 'cards', id = 'shop', columns = 3, on_action = function(data) print(data.item) end, cards = { { id = 'bread', item = 'bread', right = '$5', badge = 'x20' } } }
*/

import { Collection } from './Collection.js';
import { render_icon } from '../../utils/icon.js';

export class Cards extends Collection {
    constructor(d = {}) {
        super(d, 'cards', 'c_cards', 'cards');
        this.set_columns(d.columns);
    }

    set_columns(columns) {
        this.$el.css('grid-template-columns', columns ? `repeat(${columns}, 1fr)` : '');
    }

    update(data = {}) {
        super.update(data);
        if ('columns' in data) this.set_columns(data.columns);
    }

    make() {
        return $(`
            <div class="card">
                <div class="card_badge"></div>
                <div class="card_icon"></div>
                <div class="card_title"></div>
                <div class="card_sub"></div>
                <div class="card_right"></div>
            </div>
        `);
    }

    paint($el, e) {
        const title = e.title ?? e.label ?? e.name ?? '';

        render_icon($el.find('.card_icon'), e, String(title).slice(0, 2));
        $el.find('.card_title').text(title);
        $el.find('.card_sub').text(e.sub ?? '');
        $el.find('.card_right').text(e.right ?? '').css('color', e.color || '');
        $el.find('.card_badge').text(e.badge ?? '');
    }
}