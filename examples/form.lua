--- @file examples/form.lua
--- @description /cup_form: input, select, toggle and slider. Save sends all of their values at once.

RegisterCommand('cup_form', function()
    cup.open('form', {
        title = 'Settings',
        body = {
            { type = 'input', id = 'name', label = 'Name', placeholder = 'Your name' },
            { type = 'select', id = 'mode', label = 'Difficulty', value = 'Normal', options = { 'Easy', 'Normal', 'Hard' } },
            { type = 'toggle', id = 'sound', label = 'Sound', value = true },
            { type = 'slider', id = 'volume', label = 'Volume', min = 0, max = 100, value = 40, unit = '%' },
        },
        footer = {
            { type = 'button', label = 'Cancel', should_close = true },
            {
                type = 'button', label = 'Save', should_close = true, values = true,
                on_action = function(data)
                    local v = data.values
                    print(('name=%s mode=%s sound=%s volume=%s'):format(v.name, v.mode, tostring(v.sound), v.volume))
                end,
            },
        },
    })
end)