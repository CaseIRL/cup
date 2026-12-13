export const send = (msg) => window.postMessage(msg, '*');
export const toast = (type, text, title) => send({ action: 'ui:toast', type, text, title });

export const POS = { top: 60, left: 340 };
export const defs = {
    bread: { label: 'Bread', icon: '/cup/ui/assets/images/bread.png', weight: 0.2, weight_unit: 'kg', category: 'Food', description: 'Restores a little hunger.', w: 1, h: 1 },
    water: { label: 'Water', icon: '/cup/ui/assets/images/water_clean.png', weight: 0.5, weight_unit: 'kg', category: 'Drink', description: 'A bottle of clean water.', w: 1, h: 2 },
    iron: { label: 'Iron Ore', icon: '/cup/ui/assets/images/iron_ore.png', weight: 1, weight_unit: 'kg', category: 'Material', w: 1, h: 1 },
    cloth: { label: 'Cloth', icon: '/cup/ui/assets/images/cloth.png', weight: 0.1, weight_unit: 'kg', category: 'Material', w: 1, h: 1 },
    herb: {
        label: 'Herb',
        icon: '/cup/ui/assets/images/weed.png',
        weight: 0.1,
        weight_unit: 'kg',
        category: 'Material',
        w: 1, h: 1
    },
    bandage: { label: 'Bandage', icon: '/cup/ui/assets/images/bandage.png', weight: 0.1, weight_unit: 'kg', category: 'Medical', description: 'Stops bleeding.', w: 1, h: 1 },
    lockpick: {
        label: 'Lockpick',
        icon: '/cup/ui/assets/images/tool_lockpick.png',
        weight: 0.2,
        weight_unit: 'kg',
        category: 'Tool',
        w: 1, h: 1
    },
    phone: { label: 'Phone', icon: '/cup/ui/assets/images/blackmarket_phone.png', weight: 0.3, weight_unit: 'kg', category: 'Device', w: 1, h: 2 },
    key: { label: 'Chisel', icon: '/cup/ui/assets/images/tool_chisel.png', weight: 0.1, weight_unit: 'kg', w: 1, h: 1 },
    pistol: { label: 'Pistol', icon: '/cup/ui/assets/images/weapon_pistol.png', weight: 1.5, weight_unit: 'kg', category: 'Weapon', slot: 'weapon', description: 'A standard sidearm.', w: 2, h: 2 },
    rifle: { label: 'Rifle', icon: '/cup/ui/assets/images/weapon_assaultrifle.png', weight: 3.5, weight_unit: 'kg', category: 'Weapon', description: 'Long and awkward. Right click to rotate it.', w: 4, h: 2 }
};