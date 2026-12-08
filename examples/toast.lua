--- @file examples/toast.lua
--- @description /cup_toast: notifications. A toast with an id replaces itself, duration = 0 keeps it until clicked.

RegisterCommand('cup_toast', function()
    cup.toast({ type = 'info', title = 'Info', text = 'Something happened' })
    cup.toast({ type = 'success', title = 'Success', text = 'It worked' })
    cup.toast({ type = 'error', title = 'Error', text = 'It failed' })
    cup.toast({ id = 'sticky', type = 'warn', title = 'Sticky', text = 'Click to dismiss', duration = 0 })
end)
