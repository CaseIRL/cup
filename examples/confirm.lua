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