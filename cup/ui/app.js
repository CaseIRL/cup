import { PanelManager, Router } from './js/core/index.js';

const ui = new PanelManager();
const router = new Router(ui);
router.listen();

if (typeof GetParentResourceName !== 'function') {
    document.body.classList.add('dev');
    import('./dev/index.js');
}

/*
    Direct API (this is what the router calls):

    ui.get('inventory').set_title('Renamed');
    ui.get('inventory').update_component('weight', { value: 12 });
    ui.set_style({ accent: '#8ab4f8' });                          // recolour the whole UI
    ui.set_panel_style('store', { close: { background: 'red' } });
*/