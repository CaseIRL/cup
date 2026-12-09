--- @file examples/prompt.lua
--- @description /cup_prompt: modal prompt dialog for renaming or entering text.

local current_label = 'Starter Stash'

RegisterCommand('cup_prompt', function()
    cup.prompt('rename_stash', {
        title = 'Rename Stash',
        text = 'Enter a new label for this stash:',
        label = 'Stash Name',
        placeholder = 'e.g. Main Vault',
        value = current_label,
        confirm = 'Save',
        cancel = 'Cancel',
        on_confirm = function(data)
            local next_label = tostring(data.value or ''):gsub('^%s+', ''):gsub('%s+$', '')
            if next_label == '' then
                cup.toast({ type = 'warn', text = 'Name cannot be empty.' })
                return
            end

            current_label = next_label
            cup.toast({ type = 'success', text = ('Renamed to "%s"'):format(current_label) })
            print(('prompt confirmed -> %s'):format(current_label))
        end,
        on_cancel = function()
            print('prompt cancelled')
        end,
    })
end)