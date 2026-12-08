import { send, toast, POS } from './data.js';

const slots = {
    1: { name: 'bread', count: 3 },
    2: { name: 'water', count: 5 },
    6: { name: 'pistol', count: 1, durability: 70, metadata: { serial: 'CD67890' } },
    8: { name: 'phone', count: 1 }
};

const panel = (id, title, body, { width = '320px', footer } = {}) => () => {
    const msg = {
        action: 'ui:open',
        id: `demo_${id}`,
        options: { default_pos: POS, style: { panel: { width } } },
        title,
        body
    };
    if (footer) msg.footer = footer;
    send(msg);
    return [`demo_${id}`];
};

export const components = {
    button: {
        title: 'button', sub: 'action, data, should_close',
        open: panel('button', 'button', [
            { type: 'button', id: 'b', label: 'Click me', action: 'dev_button' }
        ])
    },

    html: {
        title: 'html', sub: 'raw html, for one-offs',
        open: panel('html', 'html', [
            { type: 'html', html: '<p>Raw HTML: <b>bold</b>, <i>italic</i> and <span style="color:#f97316">colour</span>.</p>' }
        ])
    },

    heading: {
        title: 'heading', sub: 'section title with lines',
        open: panel('heading', 'heading', [
            { type: 'heading', text: 'Section title' }
        ])
    },

    kvp: {
        title: 'kvp', sub: 'label / value rows, stats',
        open: panel('kvp', 'kvp', [{
            type: 'kvp', id: 'stats',
            rows: [
                { key: 'strength', label: 'Strength', value: 22 },
                { key: 'agility', label: 'Agility', value: 25, color: '#66cc66' },
                { key: 'speed', label: 'Movement Speed', value: '100%', hint: 'Hover text' }
            ]
        }])
    },

    progress: {
        title: 'progress', sub: 'health, stamina, weight, crafting',
        open: panel('progress', 'progress', [
            { type: 'progress', id: 'hp', label: 'Health', value: 75, max: 100, color: '#e53935' }
        ])
    },

    portrait: {
        title: 'portrait', sub: 'picture with a name',
        open: panel('portrait', 'portrait', [
            { type: 'portrait', icon: '🧍', title: 'John Doe', sub: 'Mechanic, LS Customs' }
        ])
    },

    keys: {
        title: 'keys', sub: 'key hints',
        open: panel('keys', 'keys', [
            { type: 'keys', keys: [{ key: 'E', label: 'Interact' }, { key: 'G', label: 'Cancel' }] }
        ])
    },

    input: {
        title: 'input', sub: 'text, number, password, textarea',
        open: panel('input', 'input', [
            { type: 'input', id: 'name', label: 'Name', placeholder: 'Type something...', action: 'dev_value' }
        ])
    },

    select: {
        title: 'select', sub: 'custom dropdown, keyboard + scroll',
        open: panel('select', 'select', [
            { type: 'select', id: 'mode', label: 'Difficulty', value: 'Normal', action: 'dev_value',
              options: ['Easy', 'Normal', 'Hard', 'Extreme', 'Nightmare', 'Impossible', 'Custom', 'Sandbox', 'Creative', 'Spectator'] }
        ])
    },

    toggle: {
        title: 'toggle', sub: 'on / off',
        open: panel('toggle', 'toggle', [
            { type: 'toggle', id: 'sound', label: 'Sound', value: true, action: 'dev_value' }
        ])
    },

    slider: {
        title: 'slider', sub: 'amount, volume',
        open: panel('slider', 'slider', [
            { type: 'slider', id: 'volume', label: 'Volume', min: 0, max: 100, value: 40, unit: '%', action: 'dev_value' }
        ])
    },

    search: {
        title: 'search', sub: 'filters another component live',
        open: panel('search', 'search', [
            { type: 'search', id: 'q', placeholder: 'Try "bread" or "key"...', filter: 'items' },
            {
                type: 'list', id: 'items',
                rows: [
                    { id: 'bread', item: 'bread' },
                    { id: 'water', item: 'water' },
                    { id: 'key', item: 'key' },
                    { id: 'phone', item: 'phone' }
                ]
            }
        ])
    },

    list: {
        title: 'list', sub: 'rows: click, select, right-click menu',
        open: panel('list', 'list', [{
            type: 'list', id: 'mail', action: 'dev_pick', select: true,
            menu: [{ label: 'Reply', action: 'dev_menu', data: { what: 'reply' } }, { label: 'Delete', action: 'dev_menu', data: { what: 'delete' }, danger: true }],
            rows: [
                { id: 1, title: 'Welcome', sub: 'From: City Hall', right: '2d', icon: '✉' },
                { id: 2, title: 'Rent due', sub: 'From: Landlord', right: '5h', icon: '✉', color: '#ee6666' },
                { id: 3, title: 'Job offer', sub: 'From: LS Customs', right: '1w', icon: '✉' },
                { id: 4, title: 'Old message', sub: 'From: Unknown', right: '3w', icon: '✉', disabled: true }
            ]
        }])
    },

    cards: {
        title: 'cards', sub: 'product / catalog grid',
        open: panel('cards', 'cards', [{
            type: 'cards', id: 'shop', columns: 3, action: 'dev_pick',
            cards: [
                { id: 'bread', item: 'bread', right: '$5', badge: 'x20' },
                { id: 'water', item: 'water', right: '$3', badge: 'x50' },
                { id: 'phone', item: 'phone', right: '$150', badge: 'x2' }
            ]
        }], { width: '360px' })
    },

    slot_grid: {
        title: 'slot_grid', sub: 'inventory slots, drag, tooltip, menu',
        open: panel('slot_grid', 'slot_grid', [{
            type: 'slot_grid', id: 'grid', slots: 15, columns: 5, items: slots,
            move_action: 'dev_slot_move',
            menu: [{ label: 'Use', action: 'dev_menu', data: { what: 'use' } }, { label: 'Drop', action: 'dev_menu', data: { what: 'drop' }, danger: true }]
        }], { width: '336px' })
    },

    recipe: {
        title: 'recipe', sub: 'have / need, craft button',
        open: panel('recipe', 'recipe', [{
            type: 'recipe', id: 'bandage', action: 'dev_pick', time: 3,
            output: { name: 'bandage', count: 1 },
            inputs: [{ name: 'cloth', need: 2, have: 3 }, { name: 'herb', need: 1, have: 0 }]
        }], { width: '300px' })
    },

    row: {
        title: 'row', sub: 'layout: components side by side',
        open: panel('row', 'row', [{
            type: 'row', gap: '12px', align: 'center',
            children: [
                { type: 'portrait', icon: '🧍', title: 'John', grow: 0 },
                { type: 'kvp', grow: 1, rows: [{ label: 'Job', value: 'Mechanic' }, { label: 'Rank', value: '2' }, { label: 'Pay', value: '$40/h' }] }
            ]
        }], { width: '360px' })
    },

    tabs: {
        title: 'tabs', sub: 'tabs with their own content',
        open: panel('tabs', 'tabs', [{
            type: 'tabs', id: 'tabs',
            tabs: [
                { id: 'one', label: 'First', children: [{ type: 'html', html: '<p>Content of the first tab.</p>' }] },
                { id: 'two', label: 'Second', children: [{ type: 'progress', value: 50, max: 100, label: 'Content of the second tab' }] }
            ]
        }])
    }
};

export const overlays = {
    modal: {
        title: 'modal', sub: 'a panel with modal: true',
        open: panel('modal', 'modal', [
            { type: 'button', label: 'Open the modal', action: 'dev_modal' }
        ])
    },

    toast: {
        title: 'toast', sub: 'notifications: info, success, error, warn, sticky',
        open: panel('toast', 'toast', [{
            type: 'row', gap: '6px', wrap: true,
            children: [
                { type: 'button', label: 'Info', action: 'dev_toast', data: { type: 'info', title: 'Info' } },
                { type: 'button', label: 'Success', action: 'dev_toast', data: { type: 'success', title: 'Success' } },
                { type: 'button', label: 'Error', action: 'dev_toast', data: { type: 'error', title: 'Error' } },
                { type: 'button', label: 'Warn', action: 'dev_toast', data: { type: 'warn', title: 'Warning' } },
                { type: 'button', label: 'Sticky', action: 'dev_sticky' },
                { type: 'button', label: 'Clear all', action: 'dev_toast_clear' }
            ]
        }], { width: '340px' })
    },

    context: {
        title: 'context menu', sub: 'right-click menu from anywhere',
        open: panel('context', 'context menu', [
            { type: 'button', label: 'Open a context menu', action: 'dev_context' }
        ])
    }
};

export const overlay_ids = ['demo_modal_dialog'];

export function handle(action, data) {
    switch (action) {
        case 'dev_button':
            toast('info', 'Button clicked');
            return true;

        case 'dev_value':
            toast('info', `${data.id} = ${data.value}`);
            return true;

        case 'dev_pick':
            toast('info', `Picked ${data.item}`);
            return true;

        case 'dev_menu':
            toast('info', `Menu: ${data.what} (${data.item ?? data.name ?? ''})`);
            return true;

        case 'dev_slot_move': {
            const moving = slots[data.from_slot];
            const target = slots[data.to_slot];
            if (!moving) return true;

            if (target) slots[data.from_slot] = target;
            else delete slots[data.from_slot];
            slots[data.to_slot] = moving;

            send({ action: 'ui:update', id: 'demo_slot_grid', components: { grid: { items: slots } } });
            return true;
        }

        case 'dev_modal':
            send({
                action: 'ui:open', id: 'demo_modal_dialog', options: { modal: true }, title: 'Delete character?',
                body: [{ type: 'html', html: '<p>This cannot be undone.</p>' }],
                footer: [
                    { type: 'button', label: 'Cancel', should_close: true },
                    { type: 'button', label: 'Delete', action: 'dev_modal_confirmed', should_close: true, style: { button: { background: '#7a1414' } } }
                ]
            });
            return true;

        case 'dev_modal_confirmed':
            toast('success', 'Deleted');
            return true;

        case 'dev_toast':
            toast(data.type, 'This is a toast message', data.title);
            return true;

        case 'dev_sticky':
            send({ action: 'ui:toast', id: 'sticky', type: 'warn', title: 'Sticky', text: 'Stays until clicked', duration: 0 });
            return true;

        case 'dev_toast_clear':
            send({ action: 'ui:toast_clear' });
            return true;

        case 'dev_context':
            send({
                action: 'ui:context',
                items: [
                    { label: 'Inspect', icon: '🔍', action: 'dev_menu', data: { what: 'inspect' } },
                    { label: 'Give', icon: '🤝', action: 'dev_menu', data: { what: 'give' } },
                    { label: 'Delete', icon: '🗑', action: 'dev_menu', data: { what: 'delete' }, danger: true },
                    { label: 'Disabled', disabled: true }
                ]
            });
            return true;
    }

    return false;
}