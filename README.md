# CUP - Case's UI Panel

CUP is exactly what it's named, it's my UI panel for making any sort of UI needed for resources on CFX (FiveM/RedM) platforms.

Every UI is a panel of interchangeable components, and cup has components for pretty much everything.

It has been designed to be run either standalone through `exports` or embedded into your resources.

## Screenshots

<details>
<summary>Show screenshots</summary>

<img width="1876" height="954" alt="image" src="https://github.com/user-attachments/assets/8f525a3e-7e70-446a-99a8-211b88499a6b" />
<img width="1786" height="957" alt="image" src="https://github.com/user-attachments/assets/6c5fbd49-3b70-4830-b604-f2172cfd4a00" />
<img width="1859" height="939" alt="image" src="https://github.com/user-attachments/assets/6a01dae4-99b4-4ff4-969a-aa441cafe76f" />
<img width="1301" height="773" alt="image" src="https://github.com/user-attachments/assets/e06c6396-cf10-4eb2-a97f-f92cf3d2a508" />
<img width="1299" height="776" alt="image" src="https://github.com/user-attachments/assets/63d91a1a-68df-4496-a7ee-3573ad107dbf" />

</details>

## What's The Point?

FiveM/RedM loads a separate `ui_page` for each resource using one.
This creates memory buildup. Running one unified `ui_page` to handle all of a server's UI actions is just smart.

A by-product of this is having a unified look and feel to the entire server or a catalogue of scripts, whilst having one single location to modify themes.

My plan for this is to use it in all future script updates where it will be required standalone, and to embed cup inside RIG plus any additional framework/game build ideas I have. Doing this will allow everything I make to run through a single UI which tbh? That's just way easier for me to maintain.

## Current Components

* Display
    * Heading - section title with lines
    * Html - raw HTML for one-offs
    * Image - single image or gallery
    * Keys - keybind hints
    * Kvp - label/value pairs and stats
    * Portrait - avatar/icon with title and subtitle
    * Progress - progress bar for health, stamina, weight, or crafting
    * Timer - bar or ring countdown timer
* Forms
    * Button - clickable action button
    * Checkbox List - multi-select options
    * Color Picker - colour input with hex and swatches
    * Input - text, number, password, or textarea field
    * Keypad - PIN/code entry
    * Search - live filter for another component
    * Segmented / Radio - segmented, chip, or radio option selector
    * Slider - range bar for amounts or volume
    * Stepper - increment/decrement number control
    * Toggle - on/off switch
* Layout
    * Accordion - collapsible sections
    * Group - horizontal or grouped layout container
    * Tabs - tabbed content sections
* Lists
    * Cards - product or catalog card grid
    * Collection - grouped or collection list view
    * List - selectable/clickable row list with optional context menu
    * Pager - page navigation controls
    * Recipe - crafting inputs, output, and timer info
    * Table - sortable, paginated data table
* Slots
    * Slot Grid - inventory slots with drag, tooltips, and menus
* Overlays
    * Context Menu - simple context menu on click
    * Toasts - notification toasts
    * Tooltip - on hover tooltip

## API

Every `cup.*` method works on both **client** and **server**. 

When called on the **server**, pass `src` (player server ID) as the first argument.

When running standalone (`cup` resource), call via `exports.cup:<method>(...)` (or `exports.cup.<method>(...)`). When embedded, call `cup.<method>(...)` directly.

### Panels & Components

* `cup.open(id, data)` / `cup.open(src, id, data)` - Opens (or refreshes) a panel.
* `cup.update(id, data)` / `cup.update(src, id, data)` - Partially updates an open panel and keeps registered function bindings (`append = true`).
* `cup.component(id, data)` / `cup.component(src, id, data)` - Updates a single component by ID across any open panel without needing the panel ID.
* `cup.close(id)` / `cup.close(src, id)` - Closes a panel and releases its registered callbacks (does not trigger `on_close`).

### Styling & Items

* `cup.style(style, id?)` / `cup.style(src, style, id?)` - Restyles a specific panel (`id`) or the entire UI when omitted (e.g. `{ accent = "#8ab4f8", panel = { width = "400px" } }`).
* `cup.items(defs)` / `cup.items(src, defs)` - Registers item definitions for slot grids, cards, recipes, and item tooltips (e.g. `{ bread = { label = "Bread", icon = "bread.png", weight = 0.2 } }`).

### Overlays & Dialogs

* `cup.toast(opts)` / `cup.toast(src, opts)` - Shows a toast notification (`type`: `"info" | "success" | "error" | "warn"`, `duration` in ms, `0` stays until cleared).
* `cup.toast_clear(id?)` / `cup.toast_clear(src, id?)` - Clears active toasts, or a specific toast by `id`.
* `cup.context(opts)` / `cup.context(src, opts)` - Opens a context menu at `(x, y)` with `items` and optional `payload`.
* `cup.confirm(id, opts)` / `cup.confirm(src, id, opts)` - Opens a modal confirmation dialog with `on_confirm` and `on_cancel` callbacks.
* `cup.prompt(id, opts)` / `cup.prompt(src, id, opts)` - Opens a modal text input dialog; `on_confirm(data, player_src)` receives `data.value` alongside standard callback data.

### Panel Options (`options`)

* `modal` (`boolean`) - Centers the panel with a backdrop.
* `backdrop_close` (`boolean`) - Closes on backdrop click when modal (`false` by default).
* `movable` (`boolean`) - Allows dragging (`true` by default for non-modals).
* `closable` (`boolean`) - Shows the close button (`true` by default).
* `header` (`boolean`) - Shows the panel header (`true` by default; set `false` for HUDs).
* `default_pos` (`table`) - Initial position, e.g. `{ top = 60, left = 60 }`.
* `style` (`table`) - Style overrides (`panel`, `body`, etc.).
* `input` (`boolean`) - Grabs NUI focus on open (`true` by default; set `false` for non-blocking HUDs).
* `escape` (`boolean`) - Allows `Escape` to close (`true` by default).
* `on_close` (`function`) - Callback when closed by the user (not called by `cup.close`).

### Callback Keys

Pass functions directly in your panel/component/item definitions-`cup.prepare` registers and routes them automatically:

* `on_action` - Buttons, lists, cards, tabs, inputs, selects, toggles, sliders, search, recipes, and menu items.
* `on_move` - Dragging an item to another slot (`slot_grid`).
* `on_use` - Double-clicking a slot (`slot_grid`).
* `on_drop` - Dragging an item out of the UI (`slot_grid`).
* `on_close` - Panel closed by the player.
* `on_increment` / `on_decrement` / `on_select` - Additional action hooks mapped by the function registry.
  
## Contributions

I'm not currently looking for contributions, as CUP is primarily a personal UI kit.
That said, I'm a big supporter of open source. You're more than welcome to fork the project and experiment with it.

## Support

If you need help with this resource or any of my other CFX resources. Discord is the best place to go. 

[CaseIRL Discord](https://discord.com/invite/MUckUyS5Kq)

## License

CUP is released under the [MIT License](https://github.com/CaseIRL/cup/blob/main/LICENSE).

You are free to use CUP inside your own projects, just keep in mind it may change frequently as my own needs for it grow.
