import { send, toast, defs, POS } from './data.js';

const MAX_WEIGHT = 30;
const SLOTS = 30;
const PRICE = { bread: 5, water: 3, herb: 8, cloth: 6, iron: 12, phone: 150 };

const LEFT = [
    { key: 'head', label: 'Head', icon: '🪖' },
    { key: 'chest', label: 'Chest', icon: '🧥' },
    { key: 'hands', label: 'Hands', icon: '🧤' }
];
const RIGHT = [
    { key: 'legs', label: 'Legs', icon: '👖' },
    { key: 'feet', label: 'Feet', icon: '🥾' },
    { key: 'weapon', label: 'Weapon', icon: '🔫' }
];

const RECIPES = {
    bandage: { output: { name: 'bandage', count: 1 }, inputs: [{ name: 'cloth', need: 2 }, { name: 'herb', need: 1 }], time: 3 },
    lockpick: { output: { name: 'lockpick', count: 1 }, inputs: [{ name: 'iron', need: 2 }], time: 2 }
};

const MENU = [
    { label: 'Use', icon: '▶', action: 'slot_use' },
    { label: 'Drop', icon: '⬇', action: 'slot_drop', danger: true }
];

const grids = {
    inv: {
        panel: 'inventory',
        items: {
            1: { name: 'bread', count: 3 },
            2: { name: 'water', count: 5 },
            3: { name: 'iron', count: 4 },
            4: { name: 'cloth', count: 3 },
            5: { name: 'phone', count: 1, metadata: { number: '555-0142' } },
            6: { name: 'herb', count: 2 },
            7: { name: 'pistol', count: 1, durability: 80, metadata: { serial: 'AB12345' } },
            9: { name: 'key', count: 1 },
            11: { name: 'helmet', count: 1, durability: 45 },
            12: { name: 'jacket', count: 1 },
            13: { name: 'boots', count: 1 }
        }
    },
    equip_left: { panel: 'character', items: {} },
    equip_right: { panel: 'character', items: {} }
};

let cash = 250;
let crafting = false;

const count = (name) => Object.values(grids.inv.items).reduce((n, it) => n + (it.name === name ? it.count : 0), 0);
const weight = () => Object.values(grids.inv.items).reduce((w, it) => w + (defs[it.name]?.weight || 0) * it.count, 0);

function give(name, n) {
    const stack = Object.values(grids.inv.items).find((it) => it.name === name);
    if (stack) { stack.count += n; return; }

    for (let slot = 1; slot <= SLOTS; slot++) {
        if (!grids.inv.items[slot]) { grids.inv.items[slot] = { name, count: n }; return; }
    }
}

function take(name, n) {
    for (const [slot, it] of Object.entries(grids.inv.items)) {
        if (it.name !== name) continue;
        const used = Math.min(it.count, n);
        it.count -= used;
        n -= used;
        if (it.count === 0) delete grids.inv.items[slot];
        if (n === 0) return;
    }
}

const refresh_grid = (id) => send({
    action: 'ui:update', id: grids[id].panel, components: { [id]: { items: grids[id].items } }
});

const refresh_weight = () => {
    const w = weight();
    send({
        action: 'ui:update', id: 'inventory',
        components: { weight: { value: +w.toFixed(1), max: MAX_WEIGHT, text: `${w.toFixed(1)} / ${MAX_WEIGHT} kg`, color: w > MAX_WEIGHT * 0.8 ? '#e53935' : '' } }
    });
};

const recipe = (id) => ({
    type: 'recipe', id, action: 'craft',
    output: RECIPES[id].output,
    inputs: RECIPES[id].inputs.map((i) => ({ ...i, have: count(i.name) })),
    time: RECIPES[id].time
});

const craft_tabs = () => [
    { id: 'medical', label: 'Medical', icon: '🩹', children: [recipe('bandage')] },
    { id: 'tools', label: 'Tools', icon: '🔧', children: [recipe('lockpick')] }
];

const refresh_craft = () => send({
    action: 'ui:update', id: 'craft', components: { craft_tabs: { tabs: craft_tabs() } }
});

const refresh_all = () => {
    Object.keys(grids).forEach(refresh_grid);
    refresh_weight();
    refresh_craft();
};

export const showcases = {
    inventory: {
        title: 'Inventory + character',
        sub: 'slot_grid, portrait, progress, kvp, search',
        open() {
            send({
                action: 'ui:open', id: 'inventory',
                options: { default_pos: POS, style: { panel: { width: '336px' } } },
                title: 'Inventory',
                body: [
                    { type: 'search', id: 'inv_search', placeholder: 'Search items...', filter: 'inv' },
                    {
                        type: 'slot_grid', id: 'inv', slots: SLOTS, columns: 5, items: grids.inv.items, menu: MENU,
                        move_action: 'slot_move', use_action: 'slot_use', drop_action: 'slot_drop', data: { inventory: 'player' }
                    },
                    { type: 'progress', id: 'weight', label: 'Weight', value: 0, max: MAX_WEIGHT }
                ]
            });

            send({
                action: 'ui:open', id: 'character',
                options: { default_pos: { top: POS.top, left: POS.left + 360 }, style: { panel: { width: '420px' } } },
                title: 'Character',
                body: [
                    {
                        type: 'row', gap: '12px', align: 'center',
                        children: [
                            { type: 'slot_grid', id: 'equip_left', slots: LEFT, columns: 1, grow: 0, items: grids.equip_left.items, move_action: 'slot_move' },
                            { type: 'portrait', id: 'me', icon: '🧍', title: 'John Doe', sub: 'Mechanic, LS Customs', grow: 1, style: { portrait: { size: '110px' } } },
                            { type: 'slot_grid', id: 'equip_right', slots: RIGHT, columns: 1, grow: 0, items: grids.equip_right.items, move_action: 'slot_move' }
                        ]
                    },
                    { type: 'heading', text: 'Vitals' },
                    { type: 'progress', id: 'hp', label: 'Health', value: 75, max: 100, color: '#e53935' },
                    { type: 'progress', id: 'stamina', label: 'Stamina', value: 60, max: 100, color: '#43a047' },
                    { type: 'heading', text: 'Stats' },
                    {
                        type: 'kvp', id: 'stats',
                        rows: [
                            { key: 'strength', label: 'Strength', value: 22 },
                            { key: 'agility', label: 'Agility', value: 25 },
                            { key: 'speed', label: 'Movement Speed', value: '100%' }
                        ]
                    }
                ]
            });

            refresh_weight();
            return ['inventory', 'character'];
        }
    },

    store: {
        title: 'Store',
        sub: 'cards, search, modal + slider, kvp, toast',
        open() {
            send({
                action: 'ui:open', id: 'store',
                options: { default_pos: POS, style: { panel: { width: '360px' } } },
                title: 'General Store',
                body: [
                    { type: 'kvp', id: 'wallet', rows: [{ key: 'cash', label: 'Cash', value: `$${cash}` }] },
                    { type: 'search', id: 'shop_search', placeholder: 'Search products...', filter: 'shop' },
                    {
                        type: 'cards', id: 'shop', columns: 3, action: 'store_select',
                        cards: Object.keys(PRICE).map((name) => ({ id: name, item: name, right: `$${PRICE[name]}`, badge: 'x20' }))
                    }
                ]
            });
            return ['store'];
        }
    },

    crafting: {
        title: 'Crafting',
        sub: 'tabs, recipe, progress, toast',
        open() {
            send({
                action: 'ui:open', id: 'craft',
                options: { default_pos: POS, style: { panel: { width: '336px' } } },
                title: 'Crafting',
                body: [
                    { type: 'tabs', id: 'craft_tabs', tabs: craft_tabs() },
                    { type: 'progress', id: 'craft_bar', value: 0, max: 100, text: false }
                ]
            });
            return ['craft'];
        }
    }
};

export const showcase_ids = ['inventory', 'character', 'store', 'craft', 'qty'];

export function handle(action, data) {
    const is_equip = (g) => g.startsWith('equip');

    if (action === 'slot_move') {
        const A = grids[data.from_grid].items;
        const B = grids[data.to_grid].items;
        const moving = A[data.from_slot];
        const target = B[data.to_slot];
        if (!moving) return true;

        if (is_equip(data.to_grid) && defs[moving.name]?.slot !== data.to_slot) {
            toast('error', `${defs[moving.name].label} does not fit there`, 'Cannot equip');
            return true;
        }
        if (is_equip(data.from_grid) && target && defs[target.name]?.slot !== data.from_slot) {
            toast('error', `${defs[target.name].label} does not fit there`, 'Cannot swap');
            return true;
        }

        const same = target && target.name === moving.name;

        if (data.count < moving.count) {
            if (target && !same) return true;
            if (same) target.count += data.count;
            else B[data.to_slot] = { ...moving, count: data.count };
            moving.count -= data.count;
        } else if (same) {
            target.count += moving.count;
            delete A[data.from_slot];
        } else {
            if (target) A[data.from_slot] = target;
            else delete A[data.from_slot];
            B[data.to_slot] = moving;
        }

        refresh_all();
        return true;
    }

    if (action === 'slot_drop') {
        const it = grids[data.grid].items[data.slot];
        delete grids[data.grid].items[data.slot];
        refresh_all();
        if (it) toast('info', `Dropped ${data.count}x ${defs[it.name].label}`);
        return true;
    }

    if (action === 'slot_use') {
        toast('info', `Used ${defs[data.name].label}`);
        return true;
    }

    if (action === 'store_select') {
        const def = defs[data.item];
        send({
            action: 'ui:open', id: 'qty',
            options: { modal: true, style: { panel: { width: '320px' } } },
            title: `Buy ${def.label}`,
            body: [
                { type: 'html', id: 'info', html: `<p>${def.label}: $${PRICE[data.item]} each</p>` },
                { type: 'slider', id: 'qty', label: 'Amount', min: 1, max: 10, value: 1 }
            ],
            footer: [
                { type: 'button', label: 'Cancel', should_close: true },
                { type: 'button', label: 'Buy', action: 'store_buy', data: { item: data.item }, values: true, should_close: true }
            ]
        });
        return true;
    }

    if (action === 'store_buy') {
        const qty = data.values.qty;
        const cost = PRICE[data.item] * qty;
        if (cost > cash) {
            toast('error', `You need $${cost}`, 'Not enough cash');
            return true;
        }

        cash -= cost;
        give(data.item, qty);
        refresh_all();
        send({ action: 'ui:update', id: 'store', components: { wallet: { set: { cash: `$${cash}` } } } });
        toast('success', `${qty}x ${defs[data.item].label} for $${cost}`, 'Purchased');
        return true;
    }

    if (action === 'craft') {
        const r = RECIPES[data.recipe];
        if (crafting) return true;
        if (!r.inputs.every((i) => count(i.name) >= i.need)) {
            toast('error', 'Missing materials');
            return true;
        }

        crafting = true;
        const label = defs[r.output.name].label;
        let p = 0;

        const timer = setInterval(() => {
            p = Math.min(100, p + 100 / (r.time * 10));
            send({ action: 'ui:update', id: 'craft', components: { craft_bar: { value: Math.round(p), label: `Crafting ${label}...` } } });

            if (p < 100) return;
            clearInterval(timer);
            crafting = false;

            r.inputs.forEach((i) => take(i.name, i.need));
            give(r.output.name, r.output.count);
            refresh_all();
            send({ action: 'ui:update', id: 'craft', components: { craft_bar: { value: 0, label: '' } } });
            toast('success', `Crafted ${label}`);
        }, 100);

        return true;
    }

    return false;
}