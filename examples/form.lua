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