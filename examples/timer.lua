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