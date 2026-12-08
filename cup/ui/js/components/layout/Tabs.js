/*
    Notes:
    Tabs that each have their own content. Clicking a tab shows its children.
    A tab without children only runs on_action (data.tab is the tab id), so you can send the content yourself with
    cup.component('craft', { content = { ... } }).
    Change the tabs later with tabs = { ... } (the current tab stays) or active = 'id'.

    Example:
    { type = 'tabs', id = 'craft', tabs = {
        { id = 'medical', label = 'Medical', children = { { type = 'html', html = '<p>Bandages</p>' } } },
        { id = 'tools', label = 'Tools', children = { { type = 'html', html = '<p>Lockpicks</p>' } } },
    } }
*/

import { Component } from '../../core/Component.js';
import { Region } from '../../core/Region.js';
import { send_nui_callback } from '../../utils/nui.js';

export class Tabs extends Component {
    constructor(d = {}) {
        super({ ...d, type: 'tabs' });

        this.action = d.action || '';
        this.data = d.data || {};
        this.tabs = [];
        this.active = '';

        this.$el = $(`
            <div class="c_tabs">
                <div class="tabs_bar"></div>
                <div class="tabs_content"></div>
            </div>
        `);
        this.$bar = this.$el.find('.tabs_bar');
        this.region = new Region(this.$el.find('.tabs_content'));

        this.ready(d);
        this.set_tabs(d.tabs, d.active);

        this.$bar.on('click', '.tabs_tab', (e) => this.activate($(e.currentTarget).attr('data-tab'), true));
    }

    set_tabs(list, active) {
        this.tabs = Array.isArray(list) ? list : [];
        this.$bar.empty();

        this.tabs.forEach((t) => {
            const $tab = $('<button type="button" class="tabs_tab"></button>').attr('data-tab', String(t.id));
            if (t.icon) $tab.append($('<span class="tabs_icon"></span>').text(t.icon));
            if (t.label) $tab.append($('<span></span>').text(t.label));
            this.$bar.append($tab);
        });

        const wanted = active ?? this.active;
        const exists = this.tabs.some((t) => String(t.id) === String(wanted));
        const first = this.tabs[0] ? this.tabs[0].id : '';

        this.active = '';
        this.activate(exists ? wanted : first, false);
    }

    activate(id, notify) {
        const tab = this.tabs.find((t) => String(t.id) === String(id));
        if (!tab) return;
        if (notify && String(tab.id) === String(this.active)) return;

        this.active = tab.id;

        this.$bar.children('.tabs_tab').each(function () {
            $(this).toggleClass('is_active', $(this).attr('data-tab') === String(tab.id));
        });

        if (tab.children) this.region.set(tab.children);

        if (notify && this.action) {
            const panel = this.get_panel();
            send_nui_callback(this.action, {
                ...this.data,
                id: this.id,
                panel: panel ? panel.id : '',
                tab: tab.id
            }).catch((err) => {
                console.error(`[tabs] Callback "${this.action}" failed:`, err);
            });
        }
    }

    update(data = {}) {
        super.update(data);

        if ('action' in data) this.action = data.action || '';
        if ('data' in data) this.data = data.data || {};

        if ('tabs' in data) this.set_tabs(data.tabs, data.active);
        else if ('active' in data) this.activate(data.active, false);

        if ('content' in data) this.region.set(data.content);
    }

    find(id) {
        return this.region.get(id);
    }

    collect(values) {
        this.region.collect(values);
    }

    destroy() {
        this.region.clear();
        super.destroy();
    }
}