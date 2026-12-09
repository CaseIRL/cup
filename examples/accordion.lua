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