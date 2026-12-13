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