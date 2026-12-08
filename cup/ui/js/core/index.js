/*
    Notes:
    The entry point. Importing it registers every built-in component.
    To add a component: create ui/js/components/<group>/<Name>.js, import it below and add one register_component line.
    Lua can use its type straight away.
*/

import { register_component } from './registry.js';

import { Html } from '../components/display/Html.js';
import { Heading } from '../components/display/Heading.js';
import { Kvp } from '../components/display/Kvp.js';
import { Progress } from '../components/display/Progress.js';
import { Portrait } from '../components/display/Portrait.js';
import { Keys } from '../components/display/Keys.js';

import { Button } from '../components/forms/Button.js';
import { Input } from '../components/forms/Input.js';
import { Select } from '../components/forms/Select.js';
import { Toggle } from '../components/forms/Toggle.js';
import { Slider } from '../components/forms/Slider.js';
import { Search } from '../components/forms/Search.js';

import { List } from '../components/lists/List.js';
import { Cards } from '../components/lists/Cards.js';
import { Recipe } from '../components/lists/Recipe.js';

import { SlotGrid } from '../components/slots/SlotGrid.js';

import { Group } from '../components/layout/Group.js';
import { Tabs } from '../components/layout/Tabs.js';

register_component('html', (d) => new Html(d));
register_component('heading', (d) => new Heading(d));
register_component('kvp', (d) => new Kvp(d));
register_component('progress', (d) => new Progress(d));
register_component('portrait', (d) => new Portrait(d));
register_component('keys', (d) => new Keys(d));

register_component('button', (d) => new Button(d));
register_component('input', (d) => new Input(d));
register_component('select', (d) => new Select(d));
register_component('toggle', (d) => new Toggle(d));
register_component('slider', (d) => new Slider(d));
register_component('search', (d) => new Search(d));

register_component('list', (d) => new List(d));
register_component('cards', (d) => new Cards(d));
register_component('recipe', (d) => new Recipe(d));

register_component('slot_grid', (d) => new SlotGrid(d));

register_component('group', (d) => new Group(d));
register_component('row', (d) => new Group({ direction: 'row', ...d }));
register_component('column', (d) => new Group({ direction: 'column', ...d }));
register_component('tabs', (d) => new Tabs(d));

export { register_component, create_component, has_component } from './registry.js';
export { Component } from './Component.js';
export { Panel } from './Panel.js';
export { PanelManager } from './PanelManager.js';
export { Region } from './Region.js';
export { Router } from './Router.js';