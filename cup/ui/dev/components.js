import { send, toast, defs, POS } from './data.js';

const slots = {
    1: { name: 'bread', count: 3 },
    2: { name: 'water', count: 5 },
    6: { name: 'pistol', count: 1, durability: 70, metadata: { serial: 'CD67890' } },
    8: { name: 'phone', count: 1 }
};

const containers = {
    bag: {
        width: 8, height: 5,
        items: [
            { id: 'a1', name: 'rifle', count: 1, x: 1, y: 1, durability: 80 },
            { id: 'a2', name: 'jacket', count: 1, x: 5, y: 1 },
            { id: 'a3', name: 'bread', count: 3, x: 7, y: 1 },
            { id: 'a4', name: 'water', count: 5, x: 8, y: 1 },
            { id: 'a5', name: 'pistol', count: 1, x: 1, y: 3, durability: 70, metadata: { serial: 'CD67890' } },
            { id: 'a6', name: 'phone', count: 1, x: 7, y: 3 }
        ]
    },
    pockets: {
        width: 8, height: 1,
        items: [{ id: 'b1', name: 'key', count: 1, x: 1, y: 1 }]
    }
};

let grid_id = 0;

const grid_size = (it, rotated = it.rotated) => {
    const d = defs[it.name];
    return rotated ? [d.h, d.w] : [d.w, d.h];
};

const grid_fits = (c, x, y, w, h) => x >= 1 && y >= 1 && x + w - 1 <= c.width && y + h - 1 <= c.height;

const grid_hits = (c, x, y, w, h, ignore = []) => c.items.filter((o) => {
    if (ignore.includes(o)) return false;
    const [ow, oh] = grid_size(o);
    return x < o.x + ow && x + w > o.x && y < o.y + oh && y + h > o.y;
});

const grid_remove = (c, it) => c.items.splice(c.items.indexOf(it), 1);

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

    item_grid: {
        title: 'item_grid', sub: 'tarkov grid, multi-cell items, R to rotate',
        open: panel('item_grid', 'item_grid', [
            { type: 'search', id: 'q', placeholder: 'Search items...', filter: 'bag' },
            { type: 'heading', text: 'Pockets' },
            {
                type: 'item_grid', id: 'pockets', width: containers.pockets.width, height: containers.pockets.height,
                items: containers.pockets.items, move_action: 'dev_grid_move'
            },
            { type: 'heading', text: 'Backpack' },
            {
                type: 'item_grid', id: 'bag', width: containers.bag.width, height: containers.bag.height,
                items: containers.bag.items, move_action: 'dev_grid_move',
                use_action: 'dev_menu', data: { what: 'use' },
                menu: [{ label: 'Use', action: 'dev_menu', data: { what: 'use' } }, { label: 'Drop', action: 'dev_menu', data: { what: 'drop' }, danger: true }]
            }
        ], { width: '475px' })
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
    },

    color: {
        title: 'color', sub: 'colour input, hex, swatches',
        open: panel('color', 'color', [
            {
                type: 'color', id: 'accent', label: 'Accent Colour', value: '#4dcbc2', action: 'dev_value',
                swatches: ['#ef4444', '#f97316', '#eab308', '#22c55e', '#4dcbc2', '#3b82f6', '#a855f7']
            }
        ])
    },

    stepper: {
        title: 'stepper', sub: 'increment, decrement, min / max / step',
        open: panel('stepper', 'stepper', [
            { type: 'stepper', id: 'qty', label: 'Quantity', min: 1, max: 25, step: 1, value: 1, action: 'dev_value' }
        ])
    },

    pager: {
        title: 'pager', sub: 'previous / next page, total pages',
        open: panel('pager', 'pager', [
            { type: 'pager', id: 'page', page: 1, total_pages: 5, action: 'dev_page' }
        ])
    },

    segmented: {
        title: 'segmented', sub: 'segmented, chips, radio options',
        open: panel('segmented', 'segmented', [
            {
                type: 'segmented', id: 'difficulty', label: 'Segmented', variant: 'segmented', value: 'Normal',
                options: ['Easy', 'Normal', 'Hard'], action: 'dev_value'
            },
            {
                type: 'segmented', id: 'tag', label: 'Chips', variant: 'chips', value: 'All',
                options: ['All', 'Weapons', 'Medical', 'Tools'], action: 'dev_value'
            },
            {
                type: 'segmented', id: 'priority', label: 'Radio', variant: 'radio', value: 'Medium',
                options: ['Low', 'Medium', 'High'], action: 'dev_value'
            }
        ])
    },

    checkbox_list: {
        title: 'checkbox_list', sub: 'multi-select options, permissions, filters',
        open: panel('checkbox_list', 'checkbox_list', [
            {
                type: 'checkbox_list', id: 'perms', label: 'Permissions', value: ['garage'], action: 'dev_value',
                options: [
                    { value: 'garage', label: 'Garage Access', sub: 'Store and retrieve vehicles' },
                    { value: 'safe', label: 'Safe Access', sub: 'Withdraw cash and items' },
                    { value: 'hire', label: 'Manage Staff', sub: 'Invite and promote members' },
                    { value: 'logs', label: 'View Logs', disabled: true }
                ]
            }
        ])
    },

    accordion: {
        title: 'accordion', sub: 'collapsible sections, nested components',
        open: panel('accordion', 'accordion', [
            {
                type: 'accordion', id: 'sec', multiple: true,
                sections: [
                    {
                        id: 'general', title: 'General', open: true,
                        children: [
                            { type: 'input', id: 'acc_name', label: 'Label', placeholder: 'Enter name...' },
                            { type: 'toggle', id: 'acc_enabled', label: 'Enabled', value: true }
                        ]
                    },
                    {
                        id: 'stats', title: 'Stats',
                        children: [
                            {
                                type: 'kvp',
                                rows: [
                                    { label: 'Level', value: 14 },
                                    { label: 'Rating', value: '98%' }
                                ]
                            }
                        ]
                    }
                ]
            }
        ])
    },

    image: {
        title: 'image', sub: 'single image, aspect ratio, gallery',
        open: panel('image', 'image', [
            {
                type: 'image', id: 'single_img', src: 'https://placehold.co/640x360/090909/4dcbc2?text=Single+Image',
                caption: 'Single Image', aspect: '16/9', fit: 'cover', action: 'dev_value'
            },
            {
                type: 'image', id: 'gallery_img', aspect: '16/9', fit: 'cover', action: 'dev_value',
                images: [
                    { src: 'https://placehold.co/640x360/090909/4dcbc2?text=Image+1', caption: 'Image 1' },
                    { src: 'https://placehold.co/640x360/090909/4dcbc2?text=Image+2', caption: 'Image 2' },
                    { src: 'https://placehold.co/640x360/090909/4dcbc2?text=Image+3', caption: 'Image 3' }
                ]
            }
        ])
    },

    table: {
        title: 'table', sub: 'sortable columns, pagination, row click',
        open: panel('table', 'table', [
            {
                type: 'table', id: 'roster_table', page_size: 4, sort_key: 'score', sort_dir: 'desc', action: 'dev_value',
                columns: [
                    { key: 'id', label: 'ID', sortable: true, align: 'left', width: '60px' },
                    { key: 'name', label: 'Player', sortable: true, align: 'left' },
                    { key: 'role', label: 'Role', sortable: true, align: 'left' },
                    { key: 'score', label: 'Score', sortable: true, align: 'right' }
                ],
                rows: [
                    { id: 1, name: 'Case', role: 'Lead', score: 940 },
                    { id: 2, name: 'Alex', role: 'Medic', score: 620 },
                    { id: 3, name: 'Sam', role: 'Driver', score: 810 },
                    { id: 4, name: 'Riley', role: 'Guard', score: 450 },
                    { id: 5, name: 'Jordan', role: 'Mechanic', score: 1120 },
                    { id: 6, name: 'Taylor', role: 'Dispatch', score: 730 },
                    { id: 7, name: 'Morgan', role: 'Scout', score: 515 }
                ]
            }
        ])
    },

    keypad: {
        title: 'keypad', sub: 'PIN entry, masked mode, submit action',
        open: panel('keypad', 'keypad', [
            {
                type: 'keypad', id: 'door_pin', label: 'Door PIN (4 digits)', length: 4, masked: true, action: 'dev_value'
            },
            {
                type: 'keypad', id: 'safe_code', label: 'Safe Code (6 digits)', length: 6, masked: false, action: 'dev_value'
            }
        ])
    },

    timer: {
        title: 'timer', sub: 'countdown bar, circular ring, completion action',
        open: panel('timer', 'timer', [
            {
                type: 'timer', id: 'bar_cd', label: 'Cooldown Bar', duration: 15, variant: 'bar', auto_start: true, action: 'dev_value'
            },
            {
                type: 'timer', id: 'ring_cd', label: 'Action Ring', duration: 10, variant: 'ring', auto_start: true, action: 'dev_value'
            }
        ])
    },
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
    },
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

        case 'dev_grid_move': {
            const from = containers[data.from_grid];
            const to = containers[data.to_grid];
            const item = from?.items.find((i) => i.id === data.id);
            if (!to || !item) return true;

            const count = Math.min(data.count || item.count, item.count);
            const whole = count === item.count;
            const rotated = data.rotated === true;
            const [w, h] = grid_size(item, rotated);
            const { to_x: x, to_y: y } = data;

            if (!grid_fits(to, x, y, w, h)) return true;

            const hits = grid_hits(to, x, y, w, h, [item]);
            if (hits.length > 1) return true;

            if (hits.length === 1) {
                const target = hits[0];

                if (target.name === item.name) {
                    target.count += count;
                    if (whole) grid_remove(from, item);
                    else item.count -= count;
                } else if (whole) {
                    const [tw, th] = grid_size(target);
                    const room = grid_fits(from, item.x, item.y, tw, th) && grid_hits(from, item.x, item.y, tw, th, [item, target]).length === 0;

                    if (!room) {
                        toast('error', `${defs[target.name].label} does not fit in the gap`, 'Cannot swap');
                        return true;
                    }

                    grid_remove(to, target);
                    grid_remove(from, item);
                    target.x = item.x;
                    target.y = item.y;
                    from.items.push(target);

                    Object.assign(item, { x, y, rotated });
                    to.items.push(item);
                } else {
                    return true;
                }
            } else if (whole) {
                grid_remove(from, item);
                Object.assign(item, { x, y, rotated });
                to.items.push(item);
            } else {
                item.count -= count;
                to.items.push({ ...item, id: `n${++grid_id}`, count, x, y, rotated });
            }

            const changed = { [data.from_grid]: { items: from.items }, [data.to_grid]: { items: to.items } };
            send({ action: 'ui:update', id: 'demo_item_grid', components: changed });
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

        case 'dev_page':
            toast('info', `${data.id}: page ${data.page} / ${data.total_pages}`);
            return true;
    }

    return false;
}