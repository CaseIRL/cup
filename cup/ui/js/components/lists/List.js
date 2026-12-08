/*
    Notes:
    Rows for things like mail, jobs, vehicles or contacts.
    See Collection.js for how clicking, selecting, the right click menu and updating work.

    Example:
    { type = 'list', id = 'mail', select = true, on_action = function(data) print(data.item) end, rows = { { id = 1, title = 'Welcome', sub = 'From: City Hall', right = '2d', icon = '✉' } } }
*/

import { Collection } from './Collection.js';
import { render_icon } from '../../utils/icon.js';

export class List extends Collection {
    constructor(d = {}) {
        super(d, 'list', 'c_list', 'rows');
    }

    make() {
        return $(`
            <div class="list_row">
                <div class="list_icon"></div>
                <div class="list_text">
                    <div class="list_title"></div>
                    <div class="list_sub"></div>
                </div>
                <div class="list_right"></div>
            </div>
        `);
    }

    paint($el, e) {
        render_icon($el.find('.list_icon'), e);
        $el.find('.list_title').text(e.title ?? e.label ?? e.name ?? '');
        $el.find('.list_sub').text(e.sub ?? '');
        $el.find('.list_right').text(e.right ?? '').css('color', e.color || '');
    }
}