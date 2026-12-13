# Examples

This file contains a bunch of working example UI's built by combining various CUP components.
Not every component is covered, but there should be enough logic here to figure things out. 

If not? Give me a shout.

## Running the Examples

Each example registers a test command using `cup.*` directly (as when embedded in a resource). If you are calling CUP standalone from another resource, replace `cup.<method>(...)` with `exports.cup:<method>(...)` (or `exports.cup.<method>(...)`).

| Command | File | What It Demonstrates |
| :--- | :--- | :--- |
| `/cup_accordion` | `examples/accordion.lua` | Multi-section `accordion` with `input`, `toggle`, `stepper`, `segmented`, `color`, and `kvp`, collected via `values = true` on footer submit |
| `/cup_form` | `examples/form.lua` | Scrollable settings form (`max_height` + `overflow`) with `input`, `select`, `toggle`, `slider`, `stepper`, `segmented`, `checkbox_list`, `color`, and `keypad` |
| `/cup_pager` | `examples/pager.lua` | Paginating a `list` component (`3` rows per page across `5` pages) using `pager` and `cup.update` |
| `/cup_store` | `examples/store.lua` | `cards` catalog grid (`cup.items`) that opens a `modal` `qty` panel with a `slider` and purchase `toast` |
| `/cup_timer` | `examples/timer.lua` | Ring `timer` (`auto_start = true`, `duration = 20`) controlled via `cup.component` (`+10s`, `Pause`) with completion handling (`data.state == 'complete'`) |
| `/cup_toast` | `examples/toast.lua` | `info`, `success`, `error`, and `warn` toasts, including a persistent toast (`duration = 0`) |
| `/cup_confirm` | `examples/confirm.lua` | Modal confirmation dialog (`cup.confirm`) triggering a toast on `on_confirm` |
| `/cup_prompt` | `examples/prompt.lua` | Modal text input dialog (`cup.prompt`) with trim/empty validation, `on_confirm`, and `on_cancel` |
| `/cup_inventory` | `examples/inventory.lua` | Single `slot_grid` with `search` filtering, `on_move`, `on_use`, `on_drop`, right-click `menu`, and `on_close` |
| `/cup_multi` | `examples/multi_inventory.lua` | Multiple `slot_grid` containers across two panels (`gear` and `bank`) sharing a single `move` handler and `cup.component` refreshes |
| `/cup_grid` | `examples/grid.lua` | 2D `item_grid` (`x`, `y`, `w`, `h`, rotation, stack splitting/merging, swapping, and bounds/overlap checks) across `gear` and `bank_panel` |

---

## Layout & Forms

### Collapsible Sections & Form Values

Uses an `accordion` (`multiple = true`) with nested form inputs and a `kvp` summary table. Setting `values = true` on the **Save** `button` passes collected field values in `data.values`.

```lua
--- @file examples/accordion.lua
--- @description /cup_accordion: collapsible sections with nested fields and stats.

RegisterCommand('cup_accordion', function()
    cup.open('accordion_test', {
        title = 'Settings & Stats',
        body = {
            {
                type = 'accordion',
                id = 'sections',
                multiple = true,
                sections = {
                    {
                        id = 'general',
                        title = 'General',
                        open = true,
                        children = {
                            { type = 'input', id = 'label', label = 'Label', placeholder = 'Enter name...' },
                            { type = 'toggle', id = 'enabled', label = 'Enabled', value = true },
                            { type = 'stepper', id = 'cap', label = 'Limit', min = 1, max = 50, step = 1, value = 10 },
                        },
                    },
                    {
                        id = 'appearance',
                        title = 'Appearance',
                        children = {
                            {
                                type = 'segmented',
                                id = 'theme_mode',
                                label = 'Mode',
                                variant = 'segmented',
                                value = 'dark',
                                options = { 'dark', 'contrast', 'minimal' },
                            },
                            {
                                type = 'color',
                                id = 'accent',
                                label = 'Accent',
                                value = '#4dcbc2',
                                swatches = { '#ef4444', '#eab308', '#22c55e', '#4dcbc2', '#3b82f6' },
                            },
                        },
                    },
                    {
                        id = 'stats',
                        title = 'Stats',
                        children = {
                            {
                                type = 'kvp',
                                rows = {
                                    { label = 'Status', value = 'Active' },
                                    { label = 'Session', value = '00:14:22' },
                                },
                            },
                        },
                    },
                },
            },
        },
        footer = {
            { type = 'button', label = 'Close', should_close = true },
            {
                type = 'button',
                label = 'Save',
                should_close = true,
                values = true,
                on_action = function(data)
                    local v = data.values or {}
                    print(('label=%s enabled=%s cap=%s mode=%s accent=%s'):format(
                        tostring(v.label),
                        tostring(v.enabled),
                        tostring(v.cap),
                        tostring(v.theme_mode),
                        tostring(v.accent)
                    ))
                end,
            },
        },
    })
end)

```

### Full Form Controls

Demonstrates nine input/selection controls inside a scrollable panel body (`max_height = '80vh'`, `overflow = 'auto'`) and reads all submitted values from `data.values` on **Save**.

```lua
--- @file examples/form.lua
--- @description /cup_form: input, select, toggle, slider, stepper, segmented, checkbox_list, color and keypad. Save sends all of their values at once.

RegisterCommand('cup_form', function()
    cup.open('form', {
        title = 'Settings',
        options = {
            style = {
                body = { max_height = '80vh', overflow = 'auto' },
            },
        },
        body = {
            { type = 'input', id = 'name', label = 'Name', placeholder = 'Your name' },
            { type = 'select', id = 'mode', label = 'Difficulty', value = 'Normal', options = { 'Easy', 'Normal', 'Hard' } },
            { type = 'toggle', id = 'sound', label = 'Sound', value = true },
            { type = 'slider', id = 'volume', label = 'Volume', min = 0, max = 100, value = 40, unit = '%' },
            { type = 'stepper', id = 'limit', label = 'Max Items', min = 1, max = 50, step = 1, value = 10 },
            { type = 'segmented', id = 'priority', label = 'Priority', variant = 'segmented', value = 'Medium', options = { 'Low', 'Medium', 'High' } },
            {
                type = 'checkbox_list', id = 'alerts', label = 'Alerts', value = { 'errors' },
                options = {
                    { value = 'errors', label = 'Errors', sub = 'Critical failures' },
                    { value = 'warnings', label = 'Warnings', sub = 'Non-fatal issues' },
                    { value = 'info', label = 'Info', sub = 'General activity' },
                },
            },
            {
                type = 'color', id = 'color', label = 'Accent Colour', value = '#4dcbc2',
                swatches = { '#ef4444', '#f97316', '#eab308', '#22c55e', '#4dcbc2', '#3b82f6' },
            },
            {
                type = 'keypad', id = 'pin', label = 'Access PIN', length = 4, masked = true, value = '',
            },
        },
        footer = {
            { type = 'button', label = 'Cancel', should_close = true },
            {
                type = 'button', label = 'Save', should_close = true, values = true,
                on_action = function(data)
                    local v = data.values
                    local alerts = type(v.alerts) == 'table' and table.concat(v.alerts, ',') or tostring(v.alerts)
                    print(('name=%s mode=%s sound=%s volume=%s limit=%s priority=%s alerts=[%s] color=%s pin=%s'):format(
                        v.name, v.mode, tostring(v.sound), v.volume, v.limit, v.priority, alerts, v.color, tostring(v.pin)
                    ))
                end,
            },
        },
    })
end)

```

---

## Lists, Cards & Timers

### Paginated List

Pairs a `list` (`paged_list`) with a `pager` (`page`, `total_pages`). When `pager`'s `on_action` fires with `data.page`, `cup.update` updates the `paged_list` rows in place.

```lua
--- @file examples/pager.lua
--- @description /cup_pager: client test for pager paging a list.

local total_pages = 5
local current_page = 1

local function page_rows(page)
    local rows = {}
    local start_idx = (page - 1) * 3 + 1

    for i = start_idx, start_idx + 2 do
        rows[#rows + 1] = {
            id = ('row_%d'):format(i),
            title = ('Row #%d'):format(i),
            sub = ('Page %d'):format(page),
        }
    end

    return rows
end

RegisterCommand('cup_pager', function()
    current_page = 1

    cup.open('pager_test', {
        title = 'Pager',
        body = {
            {
                type = 'list',
                id = 'paged_list',
                rows = page_rows(current_page),
                on_action = function(data)
                    print(('picked -> %s'):format(tostring(data.item)))
                end,
            },
            {
                type = 'pager',
                id = 'pager',
                page = current_page,
                total_pages = total_pages,
                on_action = function(data)
                    current_page = data.page
                    cup.update('pager_test', {
                        components = {
                            paged_list = { rows = page_rows(current_page) },
                        },
                    })
                    print(('pager -> %d / %d'):format(data.page, data.total_pages))
                end,
            },
        },
        footer = {
            { type = 'button', label = 'Close', should_close = true },
        },
    })
end)

```

### Shop Cards & Quantity Modal

Registers item metadata via `cup.items(item_defs)`, displays a 3-column `cards` grid, and opens a `modal = true` quantity panel (`qty`) with a `slider` when a card is clicked.

```lua
--- @file examples/store.lua
--- @description /cup_store: product cards, then a modal with a slider to choose how many to buy.

local item_defs = {
    bread = { label = 'Bread', icon = '🍞', weight = 0.2, weight_unit = 'kg' },
    water = { label = 'Water', icon = '💧', weight = 0.5, weight_unit = 'kg' },
}

local prices = { bread = 5, water = 3 }

local function ask_amount(item)
    cup.open('qty', {
        title = 'Buy ' .. item_defs[item].label,
        options = { modal = true, style = { panel = { width = '320px' } } },
        body = {
            { type = 'slider', id = 'qty', label = 'Amount', min = 1, max = 10, value = 1 },
        },
        footer = {
            { type = 'button', label = 'Cancel', should_close = true },
            {
                type = 'button', label = 'Buy', should_close = true,
                values = true,
                on_action = function(data)
                    local qty = data.values.qty
                    local cost = prices[item] * qty

                    cup.toast({
                        type = 'success', title = 'Purchased',
                        text = ('%sx %s for $%s'):format(qty, item_defs[item].label, cost),
                    })
                end,
            },
        },
    })
end

RegisterCommand('cup_store', function()
    cup.items(item_defs)

    cup.open('store', {
        title = 'General Store',
        options = { default_pos = { top = 60, left = 60 }, style = { panel = { width = '360px' } } },
        body = {
            {
                type = 'cards', id = 'shop', columns = 3,
                cards = {
                    { id = 'bread', item = 'bread', right = '$5', badge = 'x20' },
                    { id = 'water', item = 'water', right = '$3', badge = 'x50' },
                },

                on_action = function(data)
                    ask_amount(data.item)
                end,
            },
        },
    })
end)

```

### Live Countdown Timer

Shows a `ring` `timer` (`auto_start = true`, `duration = 20`), mutates timer state via `cup.component` (`+10s` and `Pause`), and handles completion when `data.state == 'complete'`.

```lua
--- @file examples/timer.lua
--- @description /cup_timer: live countdown/ring timer with cup.component() sync and completion handler.

local active_panel_id = 'action_timer_panel'
local timer_comp_id = 'lockpick_timer'

RegisterCommand('cup_timer', function()
    cup.open(active_panel_id, {
        title = 'Timed Action',
        body = {
            {
                type = 'timer',
                id = timer_comp_id,
                label = 'Bypassing Lock',
                duration = 20,
                variant = 'ring',
                auto_start = true,
                on_action = function(data)
                    if data and data.state == 'complete' then
                        cup.toast({
                            type = 'success',
                            text = 'Lock bypass complete.',
                        })
                        cup.component(timer_comp_id, {
                            label = 'Completed',
                            running = false,
                        })
                    end
                end,
            },
        },
        footer = {
            {
                type = 'button',
                label = '+10s',
                on_action = function()
                    cup.component(timer_comp_id, {
                        duration = 30,
                        running = true,
                    })
                end,
            },
            {
                type = 'button',
                label = 'Pause',
                on_action = function()
                    cup.component(timer_comp_id, {
                        running = false,
                    })
                end,
            },
            {
                type = 'button',
                label = 'Close',
                should_close = true,
            },
        },
    })
end)

```

---

## Overlays & Dialogs

### Toast Notifications

Fires multiple `cup.toast` calls with `info`, `success`, `error`, and `warn` types. Passing `duration = 0` keeps a toast visible until dismissed.

```lua
--- @file examples/toast.lua
--- @description /cup_toast: notifications. A toast with an id replaces itself, duration = 0 keeps it until clicked.

RegisterCommand('cup_toast', function()
    cup.toast({ type = 'info', title = 'Info', text = 'Something happened' })
    cup.toast({ type = 'success', title = 'Success', text = 'It worked' })
    cup.toast({ type = 'error', title = 'Error', text = 'It failed' })
    cup.toast({ id = 'sticky', type = 'warn', title = 'Sticky', text = 'Click to dismiss', duration = 0 })
end)

```

### Confirmation Dialog (`/cup_confirm`)

Opens a confirmation modal with `cup.confirm` and runs `on_confirm` when confirmed.

```lua
--- @file examples/confirm.lua
--- @description /cup_confirm: a yes / no dialog.

RegisterCommand('cup_confirm', function()
    cup.confirm('confirm_delete', {
        title = 'Delete character?',
        text = 'This cannot be undone.',
        on_confirm = function()
            cup.toast({ type = 'success', text = 'Deleted' })
        end,
    })
end)

```

### Text Input Prompt

Opens a modal text prompt with `cup.prompt`, validates non-empty input after trimming whitespace, and wires both `on_confirm` (`data.value`) and `on_cancel`.

```lua
--- @file examples/prompt.lua
--- @description /cup_prompt: modal prompt dialog for renaming or entering text.

local current_label = 'Starter Stash'

RegisterCommand('cup_prompt', function()
    cup.prompt('rename_stash', {
        title = 'Rename Stash',
        text = 'Enter a new label for this stash:',
        label = 'Stash Name',
        placeholder = 'e.g. Main Vault',
        value = current_label,
        confirm = 'Save',
        cancel = 'Cancel',
        on_confirm = function(data)
            local next_label = tostring(data.value or ''):gsub('^%s+', ''):gsub('%s+$', '')
            if next_label == '' then
                cup.toast({ type = 'warn', text = 'Name cannot be empty.' })
                return
            end

            current_label = next_label
            cup.toast({ type = 'success', text = ('Renamed to "%s"'):format(current_label) })
            print(('prompt confirmed -> %s'):format(current_label))
        end,
        on_cancel = function()
            print('prompt cancelled')
        end,
    })
end)

```

---

## Slots & Grids

### Slot-Indexed Inventory

Demonstrates a 20-slot (5-column) `slot_grid` paired with a `search` input (`filter = 'inv'`), handling `on_move`, `on_use`, `on_drop`, context `menu` actions, and panel `on_close`. Refreshes the component via `cup.component('inv', { items = inventory })`.

```lua
--- @file examples/inventory.lua
--- @description /cup_inventory: one inventory with search, drag, double click, right click menu and drop.

local item_defs = {
    bread = { label = 'Bread', icon = '🍞', weight = 0.2, weight_unit = 'kg', description = 'Restores a little hunger.' },
    water = { label = 'Water', icon = '💧', weight = 0.5, weight_unit = 'kg' },
    pistol = { label = 'Pistol', icon = '🔫', weight = 1.5, weight_unit = 'kg', category = 'Weapon' },
}

local inventory = {
    [1] = { name = 'bread', count = 3 },
    [2] = { name = 'water', count = 5 },
    [7] = { name = 'pistol', count = 1, durability = 80, metadata = { serial = 'AB12345' } },
}

local function refresh()
    cup.component('inv', { items = inventory })
end

RegisterCommand('cup_inventory', function()
    cup.items(item_defs)

    cup.open('inventory', {
        title = 'Inventory',
        options = {
            default_pos = { top = 60, left = 60 },
            style = { panel = { width = '336px' } },
            on_close = function() print('inventory closed') end,
        },
        body = {
            { type = 'search', id = 'inv_search', placeholder = 'Search items...', filter = 'inv' },
            {
                type = 'slot_grid', id = 'inv', slots = 20, columns = 5, items = inventory,

                -- data: from_grid, from_slot, to_grid, to_slot, name, count
                on_move = function(data)
                    local from, to = inventory[data.from_slot], inventory[data.to_slot]
                    if not from then return end

                    inventory[data.from_slot] = to
                    inventory[data.to_slot] = from
                    refresh()
                end,

                -- data: grid, slot, name
                on_use = function(data)
                    cup.toast({ type = 'info', text = 'Used ' .. item_defs[data.name].label })
                end,

                -- data: grid, slot, name, count
                on_drop = function(data)
                    inventory[data.slot] = nil
                    refresh()
                    cup.toast({ type = 'info', text = 'Dropped ' .. item_defs[data.name].label })
                end,

                menu = {
                    {
                        label = 'Use', icon = '▶',
                        on_action = function(data)
                            cup.toast({ type = 'info', text = 'Used ' .. item_defs[data.name].label })
                        end,
                    },
                    {
                        label = 'Drop', icon = '⬇', danger = true,
                        on_action = function(data)
                            inventory[data.slot] = nil
                            refresh()
                        end,
                    },
                },
            },
        },
    })
end)

```

### Multi-Container Slot Grids

Opens two panels (`gear` containing `pockets`, `vest`, and `backpack`, plus `bank_panel` containing `bank`) using slot-indexed `slot_grid` components that share a single `move` handler supporting partial stack splits, stack merges, and slot swaps.

```lua
--- @file examples/multi_inventory.lua
--- @description /cup_multi: pockets, vest and backpack in one panel and a bank in another, all sharing one move function.

local item_defs = {
    bread = { label = 'Bread', icon = '🍞', weight = 0.2, weight_unit = 'kg' },
    water = { label = 'Water', icon = '💧', weight = 0.5, weight_unit = 'kg' },
    pistol = { label = 'Pistol', icon = '🔫', weight = 1.5, weight_unit = 'kg', category = 'Weapon' },
}

local containers = {
    pockets = { slots = 4, items = { [1] = { name = 'water', count = 1 } } },
    vest = { slots = 6, items = {} },
    backpack = { slots = 12, items = { [1] = { name = 'bread', count = 4 } } },
    bank = { slots = 20, items = { [1] = { name = 'pistol', count = 1, durability = 60 } } },
}

local function move(data)
    local from, to = containers[data.from_grid], containers[data.to_grid]
    if not from or not to then return end
    if type(data.from_slot) ~= 'number' or type(data.to_slot) ~= 'number' then return end
    if data.to_slot < 1 or data.to_slot > to.slots then return end

    local item = from.items[data.from_slot]
    if not item then return end

    local target = to.items[data.to_slot]
    local count = math.min(data.count or item.count, item.count)

    if count < item.count then
        if target and target.name ~= item.name then return end

        if target then
            target.count = target.count + count
        else
            to.items[data.to_slot] = { name = item.name, count = count }
        end

        item.count = item.count - count
    elseif target and target.name == item.name then
        target.count = target.count + item.count
        from.items[data.from_slot] = nil
    else
        from.items[data.from_slot] = target
        to.items[data.to_slot] = item
    end

    cup.component(data.from_grid, { items = from.items })

    if data.to_grid ~= data.from_grid then
        cup.component(data.to_grid, { items = to.items })
    end
end

local function container_grid(name, columns)
    return {
        type = 'slot_grid', id = name, slots = containers[name].slots, columns = columns,
        items = containers[name].items,
        on_move = move,
        on_use = function(data)
            cup.toast({ type = 'info', text = ('Used %s from %s'):format(item_defs[data.name].label, data.grid) })
        end,
    }
end

RegisterCommand('cup_multi', function()
    cup.items(item_defs)

    cup.open('gear', {
        title = 'Gear',
        options = { default_pos = { top = 60, left = 60 }, style = { panel = { width = '336px' } } },
        body = {
            { type = 'heading', text = 'Pockets' }, container_grid('pockets', 4),
            { type = 'heading', text = 'Vest' }, container_grid('vest', 3),
            { type = 'heading', text = 'Backpack' }, container_grid('backpack', 6),
        },
    })

    cup.open('bank_panel', {
        title = 'Bank',
        options = { default_pos = { top = 60, left = 440 }, style = { panel = { width = '336px' } } },
        body = { container_grid('bank', 5) },
    })
end)

```

### Spatial 2D Item Grid

Uses `type = 'item_grid'` with `width`, `height`, item `w` / `h` dimensions, `x` / `y` coordinates, and `rotated` state, validating bounds, overlap counts, stack merges/splits, and swap fit before calling `cup.component` on the affected grids.

```lua
--- @file examples/multi_grid_inventory.lua
--- @description /cup_grid: pockets, vest and backpack (item_grid) in one panel and a bank in another, all sharing one move function.

local item_defs = {
    bread = { label = 'Bread', icon = '🍞', weight = 0.2, weight_unit = 'kg', w = 1, h = 1 },
    water = { label = 'Water', icon = '💧', weight = 0.5, weight_unit = 'kg', w = 1, h = 2 },
    pistol = { label = 'Pistol', icon = '🔫', weight = 1.5, weight_unit = 'kg', category = 'Weapon', w = 2, h = 2 },
    rifle = { label = 'Rifle', icon = '🔫', weight = 3.5, weight_unit = 'kg', category = 'Weapon', w = 4, h = 2 },
    jacket = { label = 'Jacket', icon = '🧥', weight = 0.8, weight_unit = 'kg', w = 2, h = 3 },
}

local containers = {
    pockets = { width = 4, height = 1, items = {
        { id = 'p1', name = 'bread', count = 2, x = 1, y = 1 },
    } },
    vest = { width = 4, height = 3, items = {} },
    backpack = { width = 8, height = 6, items = {
        { id = 'b1', name = 'rifle', count = 1, x = 1, y = 1, durability = 80 },
        { id = 'b2', name = 'jacket', count = 1, x = 5, y = 1 },
        { id = 'b3', name = 'water', count = 3, x = 7, y = 1 },
    } },
    bank = { width = 10, height = 8, items = {
        { id = 'k1', name = 'pistol', count = 1, x = 1, y = 1, durability = 60 },
    } },
}

local next_id = 0
local function new_id()
    next_id = next_id + 1
    return ('n%d'):format(next_id)
end

local function size_of(item, rotated)
    local def = item_defs[item.name]
    if rotated then return def.h, def.w end
    return def.w, def.h
end

local function find(container, id)
    for _, item in ipairs(container.items) do
        if item.id == id then return item end
    end
end

local function remove(container, item)
    for i, other in ipairs(container.items) do
        if other == item then
            table.remove(container.items, i)
            return
        end
    end
end

local function overlapping(container, x, y, w, h, ignore)
    local hits = {}

    for _, other in ipairs(container.items) do
        if not (ignore and ignore[other]) then
            local ow, oh = size_of(other, other.rotated)
            if x < other.x + ow and x + w > other.x and y < other.y + oh and y + h > other.y then
                hits[#hits + 1] = other
            end
        end
    end

    return hits
end

local function in_bounds(container, x, y, w, h)
    return x >= 1 and y >= 1 and x + w - 1 <= container.width and y + h - 1 <= container.height
end

local function refresh(from_grid, to_grid)
    cup.component(from_grid, { items = containers[from_grid].items })

    if to_grid ~= from_grid then
        cup.component(to_grid, { items = containers[to_grid].items })
    end
end

-- data: from_grid, id, name, count, to_grid, to_x, to_y, rotated, over
local function move(data)
    local from, to = containers[data.from_grid], containers[data.to_grid]
    if not from or not to then return end
    if type(data.to_x) ~= 'number' or type(data.to_y) ~= 'number' then return end

    local item = find(from, data.id)
    if not item then return end

    local count = math.min(data.count or item.count, item.count)
    local rotated = data.rotated == true
    local w, h = size_of(item, rotated)
    local x, y = data.to_x, data.to_y

    if not in_bounds(to, x, y, w, h) then return end

    -- never trust the UI: work out what is in the way again (data.over is only a hint)
    local hits = overlapping(to, x, y, w, h, { [item] = true })
    local whole = count == item.count

    if #hits > 1 then return end

    if #hits == 1 then
        local target = hits[1]

        if target.name == item.name then
            -- same item: merge the stacks
            target.count = target.count + count

            if whole then remove(from, item) else item.count = item.count - count end
        elseif whole then
            -- different item: swap, only if the other one fits in the spot this one leaves
            local tw, th = size_of(target, target.rotated)
            if not in_bounds(from, item.x, item.y, tw, th) then return end
            if #overlapping(from, item.x, item.y, tw, th, { [item] = true, [target] = true }) > 0 then return end

            remove(to, target)
            remove(from, item)

            target.x, target.y = item.x, item.y
            from.items[#from.items + 1] = target

            item.x, item.y, item.rotated = x, y, rotated
            to.items[#to.items + 1] = item
        else
            return
        end
    elseif whole then
        -- empty space: move the whole stack
        remove(from, item)
        item.x, item.y, item.rotated = x, y, rotated
        to.items[#to.items + 1] = item
    else
        -- empty space: split the stack into a new item
        item.count = item.count - count
        to.items[#to.items + 1] = {
            id = new_id(), name = item.name, count = count, x = x, y = y, rotated = rotated,
            durability = item.durability, metadata = item.metadata,
        }
    end

    refresh(data.from_grid, data.to_grid)
end

local function container_grid(name)
    local container = containers[name]

    return {
        type = 'item_grid', id = name, width = container.width, height = container.height,
        items = container.items,
        on_move = move,
        on_use = function(data)
            cup.toast({ type = 'info', text = ('Used %s from %s'):format(item_defs[data.name].label, data.grid) })
        end,
    }
end

RegisterCommand('cup_grid', function()
    cup.items(item_defs)

    cup.open('gear', {
        title = 'Gear',
        options = { default_pos = { top = 60, left = 60 }, style = { panel = { width = '520px' } } },
        body = {
            { type = 'heading', text = 'Pockets' }, container_grid('pockets'),
            { type = 'heading', text = 'Vest' }, container_grid('vest'),
            { type = 'heading', text = 'Backpack' }, container_grid('backpack'),
        },
    })

    cup.open('bank_panel', {
        title = 'Bank',
        options = { default_pos = { top = 60, left = 620 }, style = { panel = { width = '620px' } } },
        body = { container_grid('bank') },
    })
end)

```