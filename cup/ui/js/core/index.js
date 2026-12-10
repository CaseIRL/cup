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
import { Image } from '../components/display/Image.js';
import { Timer } from '../components/display/Timer.js';

import { Button } from '../components/forms/Button.js';
import { ColorPicker } from '../components/forms/ColorPicker.js';
import { Input } from '../components/forms/Input.js';
import { Select } from '../components/forms/Select.js';
import { Toggle } from '../components/forms/Toggle.js';
import { Slider } from '../components/forms/Slider.js';
import { Search } from '../components/forms/Search.js';
import { Stepper } from '../components/forms/Stepper.js';
import { Segmented } from '../components/forms/Segmented.js';
import { CheckboxList } from '../components/forms/CheckboxList.js';
import { Keypad } from '../components/forms/Keypad.js';

import { List } from '../components/lists/List.js';
import { Cards } from '../components/lists/Cards.js';
import { Recipe } from '../components/lists/Recipe.js';
import { Pager } from '../components/lists/Pager.js';
import { Table } from '../components/lists/Table.js';

import { SlotGrid } from '../components/grids/SlotGrid.js';
import { ItemGrid } from '../components/grids/ItemGrid.js';

import { Group } from '../components/layout/Group.js';
import { Tabs } from '../components/layout/Tabs.js';
import { Accordion } from '../components/layout/Accordion.js';

register_component('html', (d) => new Html(d));
register_component('heading', (d) => new Heading(d));
register_component('kvp', (d) => new Kvp(d));
register_component('progress', (d) => new Progress(d));
register_component('portrait', (d) => new Portrait(d));
register_component('keys', (d) => new Keys(d));
register_component('image', (d) => new Image(d));
register_component('timer', (d) => new Timer(d));

register_component('button', (d) => new Button(d));
register_component('color', (d) => new ColorPicker(d));
register_component('input', (d) => new Input(d));
register_component('select', (d) => new Select(d));
register_component('toggle', (d) => new Toggle(d));
register_component('slider', (d) => new Slider(d));
register_component('search', (d) => new Search(d));
register_component('stepper', (d) => new Stepper(d));
register_component('segmented', (d) => new Segmented(d));
register_component('chips', (d) => new Segmented({ variant: 'chips', ...d }));
register_component('checkbox_list', (d) => new CheckboxList(d));
register_component('keypad', (d) => new Keypad(d));

register_component('list', (d) => new List(d));
register_component('cards', (d) => new Cards(d));
register_component('recipe', (d) => new Recipe(d));
register_component('pager', (d) => new Pager(d));
register_component('table', (d) => new Table(d));

register_component('slot_grid', (d) => new SlotGrid(d));
register_component('item_grid', (d) => new ItemGrid(d));

register_component('group', (d) => new Group(d));
register_component('row', (d) => new Group({ direction: 'row', ...d }));
register_component('column', (d) => new Group({ direction: 'column', ...d }));
register_component('tabs', (d) => new Tabs(d));
register_component('accordion', (d) => new Accordion(d));

export { register_component, create_component, has_component } from './registry.js';
export { Component } from './Component.js';
export { Panel } from './Panel.js';
export { PanelManager } from './PanelManager.js';
export { Region } from './Region.js';
export { Router } from './Router.js';