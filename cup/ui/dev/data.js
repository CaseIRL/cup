export const send = (msg) => window.postMessage(msg, '*');
export const toast = (type, text, title) => send({ action: 'ui:toast', type, text, title });

export const POS = { top: 60, left: 340 };
export const defs = {
    bread: { label: 'Bread', icon: '🍞', weight: 0.2, weight_unit: 'kg', category: 'Food', description: 'Restores a little hunger.', w: 1, h: 1 },
    water: { label: 'Water', icon: 'fa-solid fa-droplet', weight: 0.5, weight_unit: 'kg', category: 'Drink', description: 'A bottle of clean water.', w: 1, h: 2 },
    iron: { label: 'Iron Ore', icon: '🪨', weight: 1, weight_unit: 'kg', category: 'Material', w: 1, h: 1 },
    cloth: { label: 'Cloth', icon: '🧵', weight: 0.1, weight_unit: 'kg', category: 'Material', w: 1, h: 1 },
    herb: {
        label: 'Herb',
        icon: `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 20h10"/><path d="M10 20c5.5-2.5.8-6.4 3-10"/><path d="M9.5 9.4c1.1.8 1.8 2.2 2.3 3.7-2 .4-3.5.4-4.8-.3-1.2-.6-2.3-1.9-3-4.2 2.8-.5 4.4 0 5.5.8z"/><path d="M14.1 6a7 7 0 0 0-1.1 4c1.9-.1 3.3-.6 4.3-1.4 1-1 1.6-2.3 1.7-4.6-2.7.1-4 1-4.9 2z"/></svg>`,
        weight: 0.1,
        weight_unit: 'kg',
        category: 'Material',
        w: 1, h: 1
    },
    bandage: { label: 'Bandage', icon: '🩹', weight: 0.1, weight_unit: 'kg', category: 'Medical', description: 'Stops bleeding.', w: 1, h: 1 },
    lockpick: {
        label: 'Lockpick',
        icon: `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg>`,
        weight: 0.2,
        weight_unit: 'kg',
        category: 'Tool',
        w: 1, h: 1
    },
    phone: { label: 'Phone', icon: '/cup/ui/assets/images/blackmarket_phone.png', weight: 0.3, weight_unit: 'kg', category: 'Device', w: 1, h: 2 },
    key: { label: 'House Key', icon: '🔑', weight: 0.1, weight_unit: 'kg', w: 1, h: 1 },
    pistol: { label: 'Pistol', icon: '🔫', weight: 1.5, weight_unit: 'kg', category: 'Weapon', slot: 'weapon', description: 'A standard sidearm.', w: 2, h: 2 },
    rifle: { label: 'Rifle', icon: '🔫', weight: 3.5, weight_unit: 'kg', category: 'Weapon', description: 'Long and awkward. Try rotating it.', w: 4, h: 2 },
    helmet: { label: 'Helmet', icon: '🪖', weight: 1, weight_unit: 'kg', category: 'Armor', slot: 'head', w: 2, h: 2 },
    jacket: { label: 'Jacket', icon: '🧥', weight: 0.8, weight_unit: 'kg', category: 'Clothing', slot: 'chest', w: 2, h: 3 },
    boots: { label: 'Boots', icon: '🥾', weight: 0.9, weight_unit: 'kg', category: 'Clothing', slot: 'feet', w: 2, h: 2 }
};