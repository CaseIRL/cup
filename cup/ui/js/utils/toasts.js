/*
    Notes:
    Notifications that stack in a corner and go away by themselves.
    Options: text, title, type (info, success, error, warn), icon, duration in ms (0 keeps it until clicked),
    id (showing an id again replaces that toast).

    Example:
    cup.toast({ type = 'success', title = 'Purchased', text = '3x Bread', duration = 4000 })
*/

const ICONS = { info: 'ℹ', success: '✔', error: '✖', warn: '⚠' };
const MAX = 5;

const live = new Map();
let seq = 0;
let $box = null;

function ensure() {
    if (!$box) {
        $box = $('#ui_toasts');
        if (!$box.length) $box = $('<div id="ui_toasts"></div>').appendTo('body');
    }
    return $box;
}

export const toasts = {
    show(opts = {}) {
        const id = opts.id ? String(opts.id) : `t_${++seq}`;
        const type = ICONS[opts.type] ? opts.type : 'info';
        const duration = opts.duration ?? 4000;

        if (live.has(id)) this.remove(id, true);

        const $t = $(`
            <div class="toast toast_${type}">
                <span class="toast_icon"></span>
                <div class="toast_main">
                    <div class="toast_title"></div>
                    <div class="toast_text"></div>
                </div>
                <div class="toast_bar"></div>
            </div>
        `);

        $t.find('.toast_icon').text(opts.icon || ICONS[type]);
        $t.find('.toast_title').text(opts.title || '');
        $t.find('.toast_text').text(opts.text || '');

        if (duration > 0) $t.find('.toast_bar').css('animation-duration', `${duration}ms`);
        else $t.find('.toast_bar').hide();

        $t.on('click', () => this.remove(id));
        ensure().append($t);

        const timer = duration > 0 ? setTimeout(() => this.remove(id), duration) : null;
        live.set(id, { $t, timer });

        while (live.size > MAX) this.remove(live.keys().next().value, true);

        return id;
    },

    remove(id, instant = false) {
        const entry = live.get(String(id));
        if (!entry) return;

        clearTimeout(entry.timer);
        live.delete(String(id));

        if (instant) {
            entry.$t.remove();
        } else {
            entry.$t.addClass('is_leaving');
            setTimeout(() => entry.$t.remove(), 200);
        }
    },

    clear() {
        [...live.keys()].forEach((id) => this.remove(id, true));
    }
};