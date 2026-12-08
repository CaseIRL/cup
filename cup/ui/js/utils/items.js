/*
    Notes:
    Item definitions: what an item is (label, icon or image, weight, description, category).
    They are sent once with cup.items(), and slots then only carry { name, count, durability, metadata }.
    An entry finds its definition by entry.item or entry.name, and anything on the entry wins over the definition.

    Example:
    cup.items({ bread = { label = 'Bread', icon = '🍞', weight = 0.2, weight_unit = 'kg', description = 'Tasty.' } })
*/

let defs = {};

export function set_items(map = {}) {
    defs = { ...defs, ...map };
}

export function get_def(name) {
    return defs[name] || null;
}

export function resolve(entry = {}) {
    const def = defs[entry.item ?? entry.name] || {};
    return { ...def, ...entry, metadata: { ...(def.metadata || {}), ...(entry.metadata || {}) } };
}

const title_case = (s) => String(s).replace(/_/g, ' ').replace(/^./, (c) => c.toUpperCase());

export function describe(entry = {}) {
    const it = resolve(entry);
    const lines = [];

    if (it.count > 1) lines.push(['Amount', it.count]);

    if (it.weight != null) {
        const total = +(it.weight * (it.count || 1)).toFixed(2);
        lines.push(['Weight', `${total}${it.weight_unit || ''}`]);
    }

    Object.entries(it.metadata).forEach(([key, value]) => lines.push([title_case(key), value]));

    return { title: it.label || it.name || '', sub: it.category || '', text: it.description || '', lines };
}