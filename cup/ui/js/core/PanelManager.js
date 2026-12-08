/*
    Notes:
    Creates and finds panels, holds the styles that apply to every panel, and gives the mouse and keyboard back when the last panel that needs them closes.
*/

import { Panel } from './Panel.js';
import { apply_style, merge_style } from '../utils/style.js';

export class PanelManager {
    constructor(options = {}) {
        this.panels = {};
        this.base_style = options.base_style || {};
        this.global_style = {};
        this.applied_vars = [];

        this.on_idle = options.on_idle || null;
        this.idle_delay = options.idle_delay ?? 120;
        this.idle_timer = null;
        this.has_focus = false;

        this.render_style();
    }

    create(id, options = {}) {
        if (this.panels[id]) {
            this.panels[id].destroy();
        }

        const panel = new Panel(id, { ...options, on_state: () => this.sync_focus() });
        this.panels[id] = panel;
        return panel;
    }

    open_panels() {
        return Object.values(this.panels).filter((p) => p.is_open);
    }

    sync_focus() {
        clearTimeout(this.idle_timer);

        if (this.open_panels().some((p) => p.input)) {
            this.has_focus = true;
            return;
        }

        if (!this.has_focus) return;

        this.idle_timer = setTimeout(() => {
            if (this.open_panels().some((p) => p.input)) return;
            this.has_focus = false;
            if (this.on_idle) this.on_idle();
        }, this.idle_delay);
    }

    escape() {
        const open = this.open_panels().filter((p) => p.closable && p.escape);
        const modals = open.filter((p) => p.modal);

        (modals.length ? modals : open).forEach((p) => p.close());
    }

    get(id) {
        return this.panels[id] || null;
    }

    remove(id) {
        if (!this.panels[id]) return;
        this.panels[id].destroy();
        delete this.panels[id];
        this.sync_focus();
    }

    set_style(style) {
        this.global_style = merge_style(this.global_style, style);
        this.render_style();
    }

    replace_style(style = {}) {
        this.global_style = merge_style({}, style);
        this.render_style();
    }

    reset_style() {
        this.global_style = {};
        this.render_style();
    }

    set_panel_style(id, style) {
        const panel = this.get(id);
        if (panel) panel.set_style(style);
    }

    reset_panel_style(id) {
        const panel = this.get(id);
        if (panel) panel.reset_style();
    }

    render_style() {
        const root = document.documentElement;

        this.applied_vars.forEach((name) => root.style.removeProperty(name));

        this.applied_vars = apply_style(root, merge_style(this.base_style, this.global_style));
    }
}