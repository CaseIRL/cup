/*
    Notes:
    Turns messages sent from Lua into actions on the panels. The cup.* functions in init.lua send these for you.

    Messages from Lua:
    ui:open          create the panel if needed, fill it and show it
    ui:update        change the title, body, footer or components of an open panel
    ui:component     update one component in whichever open panel holds it
    ui:close         close a panel without calling its on_close
    ui:style         restyle one panel (with an id) or everything
    ui:items         item definitions
    ui:toast         show a notification
    ui:toast_clear   remove one notification, or all of them
    ui:context       show a context menu

    Sent back to Lua:
    cup_nui_handler        every click or change, as the payload plus action = the label of your function
    nui:remove_focus   the last panel that needs the mouse has closed

    Escape is handled here: it closes an open modal first, otherwise every panel that can be closed.
    Add your own message with router.on('my:message', (msg) => { ... })
*/

import { send_nui_callback, remove_focus } from '../utils/nui.js';
import { set_items } from '../utils/items.js';
import { toasts } from '../utils/toasts.js';
import { context_menu } from '../utils/context_menu.js';

export class Router {
    constructor(ui) {
        this.ui = ui;
        this.ui.on_idle = () => remove_focus();
        this.handlers = {
            'ui:open': (m) => this.open(m),
            'ui:update': (m) => this.update(m),
            'ui:close': (m) => this.close(m),
            'ui:style': (m) => this.style(m),
            'ui:component': (m) => this.component(m),
            'ui:items': (m) => set_items(m.items),
            'ui:toast': (m) => toasts.show(m),
            'ui:toast_clear': (m) => (m.id ? toasts.remove(m.id) : toasts.clear()),
            'ui:context': (m) => context_menu.show(
                m.x ?? window.innerWidth / 2,
                m.y ?? window.innerHeight / 2,
                m.items,
                m.payload
            )
        };
    }

    listen() {
        window.addEventListener('message', (e) => this.handle(e.data));

        window.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') this.ui.escape();
        });
    }

    handle(msg) {
        if (!msg || typeof msg.action !== 'string') return;
        const fn = this.handlers[msg.action];
        if (fn) fn(msg);
    }

    on(action, fn) {
        this.handlers[action] = fn;
    }

    open(msg) {
        if (!msg.id) return;

        let panel = this.ui.get(msg.id);

        if (!panel) {
            const { on_close, ...options } = msg.options || {};

            panel = this.ui.create(msg.id, {
                ...options,
                on_close: on_close ? (p) => send_nui_callback(on_close, { id: p.id }) : null
            });
        }

        panel.apply(msg);
        panel.open();
    }

    update(msg) {
        const panel = this.ui.get(msg.id);
        if (panel) panel.apply(msg);
    }

    component(msg) {
        for (const panel of Object.values(this.ui.panels)) {
            if (panel.update_component(msg.id, msg.data || {})) return;
        }
    }

    close(msg) {
        const panel = this.ui.get(msg.id);
        if (panel) panel.close(true);
    }

    style(msg) {
        if (!msg.style) return;
        if (msg.id) this.ui.set_panel_style(msg.id, msg.style);
        else this.ui.set_style(msg.style);
    }
}