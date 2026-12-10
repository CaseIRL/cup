/*
    Notes:
    A small menu that opens where you click. Each entry runs its own on_action.
    Escape or clicking somewhere else closes it.

    Example:
    cup.context({ items = {
        { label = 'Use', on_action = function(data) ... end },
        { label = 'Drop', danger = true, on_action = function(data) ... end },
    } })
*/

import { send_nui_callback } from './nui.js';

let $menu = null;

function close() {
    if ($menu) {
        $menu.remove();
        $menu = null;
    }
}

export const context_menu = {
    show(x, y, items = [], payload = {}) {
        close();
        if (!items.length) return;

        $menu = $('<div class="ui_menu"></div>');

        items.forEach((item) => {
            const $item = $('<button type="button" class="menu_item"></button>')
                .text(item.label || '')
                .toggleClass('is_danger', !!item.danger)
                .prop('disabled', !!item.disabled);

            if (item.icon) $item.prepend($('<span class="menu_icon"></span>').text(item.icon));

            $item.on('click', () => {
                close();

                if (item.run) {
                    item.run(payload);
                    return;
                }

                if (!item.action) return;

                send_nui_callback(item.action, { ...payload, ...(item.data || {}) }).catch((err) => {
                    console.error(`[menu] Callback "${item.action}" failed:`, err);
                });
            });

            $menu.append($item);
        });

        $('body').append($menu);

        const left = Math.min(x, window.innerWidth - $menu.outerWidth() - 4);
        const top = Math.min(y, window.innerHeight - $menu.outerHeight() - 4);
        $menu.css({ left: Math.max(4, left), top: Math.max(4, top) });
    },

    hide: close,

    is_open() {
        return !!$menu;
    }
};

$(document).on('mousedown', (e) => {
    if ($menu && !$(e.target).closest('.ui_menu').length) close();
});

window.addEventListener('keydown', (e) => {
    if ($menu && e.key === 'Escape') {
        close();
        e.stopImmediatePropagation();
    }
}, true);