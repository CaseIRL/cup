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