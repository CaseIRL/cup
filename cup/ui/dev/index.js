/*
    Notes:
    Browser testing tools, never loaded in the game.
    A menu on the left opens demos: examples, one panel per component, and overlays.
    A fake server plays the part of Lua by answering every callback.
    Delete the dev folder for production.
*/

import { send, defs } from './data.js';
import { showcases, handle as handle_showcase } from './showcase.js';
import { components, overlays, handle as handle_component } from './components.js';

const kinds = {
    example: { list: 'dev_examples', items: showcases },
    component: { list: 'dev_components', items: components },
    overlay: { list: 'dev_overlays', items: overlays }
};

const rows = (items) => Object.entries(items).map(([id, d]) => ({ id, title: d.title, sub: d.sub }));

function open_demo(kind, id) {
    const demo = kinds[kind]?.items[id];
    if (!demo) return;

    demo.open();

    Object.entries(kinds).forEach(([k, { list }]) => {
        send({ action: 'ui:update', id: 'dev_menu', components: { [list]: { selected: k === kind ? id : null } } });
    });
}

window.addEventListener('nui_callback', (e) => {
    const { action, data } = e.detail;

    if (action === 'dev_open') return open_demo(data.kind, data.item);

    handle_showcase(action, data) || handle_component(action, data);
});

send({ action: 'ui:items', items: defs });

send({
    action: 'ui:open', id: 'dev_menu',
    options: { default_pos: { top: 60, left: 40 }, closable: false, style: { panel: { width: '280px' }, body: { max_height: '80vh', overflow: 'auto' } } },
    title: 'UI demos',
    body: [
        { type: 'heading', text: 'Examples' },
        { type: 'list', id: 'dev_examples', select: true, action: 'dev_open', data: { kind: 'example' }, rows: rows(showcases) },
        { type: 'heading', text: 'Components' },
        { type: 'list', id: 'dev_components', select: true, action: 'dev_open', data: { kind: 'component' }, rows: rows(components) },
        { type: 'heading', text: 'Overlays' },
        { type: 'list', id: 'dev_overlays', select: true, action: 'dev_open', data: { kind: 'overlay' }, rows: rows(overlays) }
    ]
});

open_demo('example', 'inventory');