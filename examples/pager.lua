--- @file examples/pager.lua
--- @description /cup_pager: client test for pager paging a list.

local total_pages = 5
local current_page = 1

local function page_rows(page)
    local rows = {}
    local start_idx = (page - 1) * 3 + 1

    for i = start_idx, start_idx + 2 do
        rows[#rows + 1] = {
            id = ('row_%d'):format(i),
            title = ('Row #%d'):format(i),
            sub = ('Page %d'):format(page),
        }
    end

    return rows
end

RegisterCommand('cup_pager', function()
    current_page = 1

    cup.open('pager_test', {
        title = 'Pager',
        body = {
            {
                type = 'list',
                id = 'paged_list',
                rows = page_rows(current_page),
                on_action = function(data)
                    print(('picked -> %s'):format(tostring(data.item)))
                end,
            },
            {
                type = 'pager',
                id = 'pager',
                page = current_page,
                total_pages = total_pages,
                on_action = function(data)
                    current_page = data.page
                    cup.update('pager_test', {
                        components = {
                            paged_list = { rows = page_rows(current_page) },
                        },
                    })
                    print(('pager -> %d / %d'):format(data.page, data.total_pages))
                end,
            },
        },
        footer = {
            { type = 'button', label = 'Close', should_close = true },
        },
    })
end)