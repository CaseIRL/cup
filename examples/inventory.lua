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