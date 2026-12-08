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