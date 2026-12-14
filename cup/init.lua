--- @file cup/init.lua
--- @description Main initialization file for CUP.
--- Everything is self-contained to allow CUP to run standalone or embedded smoothly.

--- @section Namespace

cup = {}

cup.resource_name = GetCurrentResourceName()
cup.server = IsDuplicityVersion()
cup.client = not cup.server
cup.embeded = cup.resource_name ~= "cup"
cup.functions = {}

cup.github_url = "https://api.github.com/repos/CaseIRL/cup/releases/latest"

--- @section Resource Metadata

cup.metadata = {
    name = "cup",
    description = "Case's UI Panel.",
    version = "1.0.0",
    author = "CaseIRL",
}

--- @section Core Settings

cup.settings = {
    debug = true,
    language = "en",
    version_check = true,
}

--- @section Version Check

if cup.server then

    local function parse_version(v)
        local parts = {}
        for n in tostring(v):gsub("^v", ""):gmatch("%d+") do
            parts[#parts + 1] = tonumber(n)
        end
        return parts
    end

    local function is_newer(remote, current)
        local a, b = parse_version(remote), parse_version(current)
        for i = 1, math.max(#a, #b) do
            local x, y = a[i] or 0, b[i] or 0
            if x ~= y then return x > y end
        end
        return false
    end

    local function render_startup(status, remote)
        local current = cup.metadata.version
        local mode = cup.embeded and (" ^5(" .. cup.resource_name .. ")^7") or ""
        local tags = {
            disabled = "^3[Version check disabled]^7",
            unknown = "^8[Unable to verify]^7",
            current = "^2[Up to date]^7",
            outdated = remote and ("^3[v" .. remote.version .. " Available]^7") or "",
        }

        print(("^7[%s]^2 v%s^7%s %s"):format(cup.metadata.name, current, mode, tags[status]))

        if status == "outdated" and remote and remote.download then
            print(("^3[%s] Update: ^5%s^7"):format(cup.metadata.name, remote.download))
        end
    end

    local function check_release()
        if not cup.settings.version_check then
            return render_startup("disabled")
        end

        PerformHttpRequest(cup.github_url, function(status, body)
            if status ~= 200 then return render_startup("unknown") end

            local ok, release = pcall(json.decode, body or "")
            if not ok or type(release) ~= "table" or type(release.tag_name) ~= "string" then
                return render_startup("unknown")
            end

            local remote = {
                version = (release.tag_name:gsub("^v", "")),
                download = release.html_url,
            }

            render_startup(is_newer(remote.version, cup.metadata.version) and "outdated" or "current", remote)
        end, "GET", "", { ["User-Agent"] = "CUP-VersionChecker" })
    end

    check_release()

end

--- @section Debug

function cup.debug(...)
    if not cup.settings.debug then return end
    print(("^3[cup]^7 %s"):format(table.concat({ ... }, " ")))
end

--- @section Function Registry

local ACTION_KEYS = {
    on_action = "action", -- button, list, cards, tabs, input, select, toggle, slider, search, recipe, menu items
    on_move = "move_action", -- slot_grid: an item was dragged to another slot
    on_use = "use_action", -- slot_grid: double click
    on_drop = "drop_action", -- slot_grid: dragged out of the UI
    on_close = "on_close", -- panel options: the player closed the panel
    on_increment = "on_increment",
    on_decrement = "on_decrement",
    on_select = "on_select",
}

cup.function_src = {}
cup.owners = {}

local function is_callable(v)
    if type(v) == "function" then return true end
    if type(v) ~= "table" then return false end

    local mt = getmetatable(v)
    return (mt and mt.__call ~= nil) or v.__cfx_functionReference ~= nil
end

function cup.has_function(label)
    return cup.functions[label] ~= nil
end

function cup.register_function(label, fn, src)
    cup.functions[label] = fn
    if cup.server then cup.function_src[label] = src or -1 end
end

function cup.call_registered_function(label, data, source)
    local fn = cup.functions[label]
    if not fn then return false end
    return fn(data, source)
end

function cup.sanitize(data, path, labels, src)
    path = path or "root"
    local out = {}

    for k, v in pairs(data) do
        local out_key = ACTION_KEYS[k]

        if out_key and is_callable(v) then
            local p = (("%s_%s"):format(path, tostring(k)):gsub("[^%w_]", ""))
            cup.register_function(p, v, src)
            if labels then labels[#labels + 1] = p end
            out[out_key] = p
        elseif type(v) == "table" then
            local p = (("%s_%s"):format(path, tostring(k)):gsub("[^%w_]", ""))
            out[k] = cup.sanitize(v, p, labels, src)
        elseif type(v) == "function" then
            cup.debug(("ignored a function under '%s' (use one of: on_action, on_move, on_use, on_drop, on_close)"):format(tostring(k)))
        else
            out[k] = v
        end
    end

    return out
end

local function owner_key(src)
    return tostring(src or "client")
end

local function release_labels(labels)
    for i = 1, #labels do
        cup.functions[labels[i]] = nil
        cup.function_src[labels[i]] = nil
    end
end

function cup.prepare(src, id, data, append)
    local key = owner_key(src)
    cup.owners[key] = cup.owners[key] or {}

    local labels = {}
    if append and cup.owners[key][id] then labels = cup.owners[key][id] end
    if not append and cup.owners[key][id] then release_labels(cup.owners[key][id]) end

    local root = cup.server and ("p%s_%s"):format(tostring(src), id) or id
    local out = cup.sanitize(data, (root:gsub("[^%w_]", "")), labels, src)

    cup.owners[key][id] = labels
    return out
end

function cup.release(src, id)
    local key = owner_key(src)
    local owned = cup.owners[key]
    if not owned then return end

    if id then
        if owned[id] then release_labels(owned[id]) end
        owned[id] = nil
    else
        for _, labels in pairs(owned) do release_labels(labels) end
        cup.owners[key] = nil
    end
end

--- @section Messages

function cup.args(...)
    if cup.server then return ... end
    return nil, ...
end

function cup.dispatch(src, message)
    if cup.server then
        TriggerClientEvent(cup.resource_name .. ":client:message", src, message)
    else
        cup.receive(message)
    end
end

--- @section Server

if cup.server then

    RegisterNetEvent(cup.resource_name .. ":server:cup_nui_handler", function(data)
        local src = source
        if type(data) ~= "table" or not data.action then return end

        local owner = cup.function_src[data.action]
        if owner == nil or (owner ~= -1 and owner ~= src) then return end

        local ok, err = pcall(cup.call_registered_function, data.action, data, src)
        if not ok then
            print(("^1[cup] function '%s' failed for source %s: %s^7"):format(data.action, src, err))
        end
    end)

    AddEventHandler("playerDropped", function()
        cup.release(source)
    end)

end

--- @section Client

if cup.client then

    function cup.receive(message)
        if message.action == "ui:open" and not (type(message.options) == "table" and message.options.input == false) then
            SetNuiFocus(true, true)
        end

        SendNUIMessage(message)
    end

    RegisterNetEvent(cup.resource_name .. ":client:message", function(message)
        if type(message) == "table" then cup.receive(message) end
    end)

    RegisterNUICallback("cup_nui_handler", function(data, cb)
        if type(data) ~= "table" or not data.action then
            return cb(false)
        end

        if cup.has_function(data.action) then
            local ok, err = pcall(cup.call_registered_function, data.action, data)
            if not ok then
                print(("^1[cup] function '%s' failed: %s^7"):format(data.action, err))
            end
        else
            TriggerServerEvent(cup.resource_name .. ":server:cup_nui_handler", data)
        end

        if data.should_close then SetNuiFocus(false, false) end
        cb(true)
    end)

    RegisterNUICallback("nui:remove_focus", function(_, cb)
        SetNuiFocus(false, false)
        cb(true)
    end)

    AddEventHandler("onResourceStop", function(resource)
        if resource == cup.resource_name then SetNuiFocus(false, false) end
    end)

end

--- @section API

--- @class CupPanelOptions
--- @field modal? boolean
--- @field backdrop_close? boolean
--- @field movable? boolean
--- @field closable? boolean
--- @field header? boolean
--- @field default_pos? table
--- @field style? table
--- @field input? boolean
--- @field escape? boolean
--- @field on_close? function

--- @class CupPanelData
--- @field title? string
--- @field body? table[]
--- @field footer? table[]
--- @field components? table<string, table>
--- @field options? CupPanelOptions

--- @class CupToastOptions
--- @field text? string
--- @field title? string
--- @field type? "info"|"success"|"error"|"warn"
--- @field icon? string
--- @field duration? number Duration in milliseconds (0 keeps toast open until cleared).
--- @field id? string

--- @class CupContextItem
--- @field label string
--- @field icon? string
--- @field danger? boolean
--- @field disabled? boolean
--- @field on_action? function

--- @class CupContextOptions
--- @field x? number
--- @field y? number
--- @field items? CupContextItem[]
--- @field payload? any

--- @class CupConfirmOptions
--- @field title? string
--- @field text? string
--- @field confirm? string
--- @field cancel? string
--- @field on_confirm? function
--- @field on_cancel? function

--- @class CupPromptOptions
--- @field title? string
--- @field text? string
--- @field label? string
--- @field placeholder? string
--- @field value? string
--- @field confirm? string
--- @field cancel? string
--- @field on_confirm? function
--- @field on_cancel? function

--- Opens (or refreshes) a panel.
--- On the server, pass `(src, id, data)`; on the client, pass `(id, data)`.
--- @param src_or_id integer|string Player server ID on server, or panel ID on client.
--- @param id_or_data string|CupPanelData Panel ID on server, or panel data on client.
--- @param data? CupPanelData Panel data when called on the server.
--- @return boolean
function cup.open(src_or_id, id_or_data, data)
    local src, id, panel_data = cup.args(src_or_id, id_or_data, data)
    if type(id) ~= "string" or type(panel_data) ~= "table" then return false end

    local message = cup.prepare(src, id, panel_data, false)
    message.action = "ui:open"
    message.id = id

    cup.dispatch(src, message)
    return true
end

--- Changes an open panel.
--- On the server, pass `(src, id, data)`; on the client, pass `(id, data)`.
--- @param src_or_id integer|string Player server ID on server, or panel ID on client.
--- @param id_or_data string|CupPanelData Panel ID on server, or partial update data on client.
--- @param data? CupPanelData Partial update data when called on the server.
--- @return boolean
function cup.update(src_or_id, id_or_data, data)
    local src, id, panel_data = cup.args(src_or_id, id_or_data, data)
    if type(id) ~= "string" or type(panel_data) ~= "table" then return false end

    local message = cup.prepare(src, id, panel_data, true)
    message.action = "ui:update"
    message.id = id

    cup.dispatch(src, message)
    return true
end

--- Updates one component wherever it is, in any open panel, without knowing which.
--- On the server, pass `(src, id, data)`; on the client, pass `(id, data)`.
--- @param src_or_id integer|string Player server ID on server, or component ID on client.
--- @param id_or_data string|table Component ID on server, or component data on client.
--- @param data? table Component data when called on the server.
--- @return boolean
function cup.component(src_or_id, id_or_data, data)
    local src, id, comp_data = cup.args(src_or_id, id_or_data, data)
    if type(id) ~= "string" or type(comp_data) ~= "table" then return false end

    cup.dispatch(src, {
        action = "ui:component",
        id = id,
        data = cup.prepare(src, "component_" .. id, comp_data, true),
    })
    return true
end

--- Closes a panel without calling its `on_close` callback.
--- On the server, pass `(src, id)`; on the client, pass `(id)`.
--- @param src_or_id integer|string Player server ID on server, or panel ID on client.
--- @param id? string Panel ID when called on the server.
--- @return boolean
function cup.close(src_or_id, id)
    local src, panel_id = cup.args(src_or_id, id)
    if type(panel_id) ~= "string" then return false end

    cup.release(src, panel_id)
    cup.dispatch(src, { action = "ui:close", id = panel_id })
    return true
end

--- Restyles one panel (`id`), or the whole UI (no `id`), e.g. `{ accent = "#8ab4f8", panel = { width = "400px" } }`.
--- On the server, pass `(src, style, id?)`; on the client, pass `(style, id?)`.
--- @param src_or_style integer|table Player server ID on server, or style table on client.
--- @param style_or_id table|string Style table on server, or optional panel ID on client.
--- @param id? string Optional panel ID when called on the server.
--- @return boolean
function cup.style(src_or_style, style_or_id, id)
    local src, style, panel_id = cup.args(src_or_style, style_or_id, id)
    if type(style) ~= "table" then return false end

    cup.dispatch(src, { action = "ui:style", id = panel_id, style = style })
    return true
end

--- Sends item definitions once before opening panels that display items,
--- e.g. `{ bread = { label = "Bread", icon = "bread.png", weight = 0.2, description = "..." } }`.
--- On the server, pass `(src, defs)`; on the client, pass `(defs)`.
--- @param src_or_defs integer|table Player server ID on server, or item definitions table on client.
--- @param defs? table Item definitions table when called on the server.
--- @return boolean
function cup.items(src_or_defs, defs)
    local src, item_defs = cup.args(src_or_defs, defs)
    if type(item_defs) ~= "table" then return false end

    cup.dispatch(src, { action = "ui:items", items = item_defs })
    return true
end

--- Displays a toast notification.
--- On the server, pass `(src, opts)`; on the client, pass `(opts)`.
--- @param src_or_opts integer|CupToastOptions Player server ID on server, or toast options on client.
--- @param opts? CupToastOptions Toast options when called on the server.
--- @return boolean
function cup.toast(src_or_opts, opts)
    local src, toast_opts = cup.args(src_or_opts, opts)
    if type(toast_opts) ~= "table" then return false end

    local message = cup.sanitize(toast_opts)
    message.action = "ui:toast"

    cup.dispatch(src, message)
    return true
end

--- Clears active toast notifications (optionally filtered by toast `id`).
--- On the server, pass `(src, id?)`; on the client, pass `(id?)`.
--- @param src_or_id? integer|string Player server ID on server, or optional toast ID on client.
--- @param id? string Optional toast ID when called on the server.
--- @return boolean
function cup.toast_clear(src_or_id, id)
    local src, toast_id = cup.args(src_or_id, id)
    cup.dispatch(src, { action = "ui:toast_clear", id = toast_id })
    return true
end

--- Opens a clickable context menu at `(x, y)`.
--- On the server, pass `(src, opts)`; on the client, pass `(opts)`.
--- @param src_or_opts integer|CupContextOptions Player server ID on server, or context menu options on client.
--- @param opts? CupContextOptions Context menu options when called on the server.
--- @return boolean
function cup.context(src_or_opts, opts)
    local src, ctx_opts = cup.args(src_or_opts, opts)
    if type(ctx_opts) ~= "table" then return false end

    local message = cup.prepare(src, "cup_context", ctx_opts, false)
    message.action = "ui:context"

    cup.dispatch(src, message)
    return true
end

local function escape_html(text)
    return (tostring(text):gsub("[&<>\"]", { ["&"] = "&amp;", ["<"] = "&lt;", [">"] = "&gt;", ['"'] = "&quot;" }))
end

--- Opens a modal confirmation dialog with Confirm and Cancel buttons.
--- On the server, pass `(src, id, opts)`; on the client, pass `(id, opts)`.
--- @param src_or_id integer|string Player server ID on server, or dialog/panel ID on client.
--- @param id_or_opts string|CupConfirmOptions Dialog/panel ID on server, or confirm options on client.
--- @param opts? CupConfirmOptions Confirm options when called on the server.
--- @return boolean
function cup.confirm(src_or_id, id_or_opts, opts)
    local src, id, confirm_opts = cup.args(src_or_id, id_or_opts, opts)
    if type(id) ~= "string" or type(confirm_opts) ~= "table" then return false end

    local panel = {
        options = { modal = true },
        title = confirm_opts.title or "Are you sure?",
        body = { { type = "html", html = "<p>" .. escape_html(confirm_opts.text or "") .. "</p>" } },
        footer = {
            { type = "button", label = confirm_opts.cancel or "Cancel", should_close = true, on_action = confirm_opts.on_cancel },
            { type = "button", label = confirm_opts.confirm or "Confirm", should_close = true, on_action = confirm_opts.on_confirm },
        },
    }

    if cup.server then return cup.open(src, id, panel) end
    return cup.open(id, panel)
end

--- Opens a modal prompt dialog with a text input, Confirm, and Cancel buttons.
--- On the server, pass `(src, id, opts)`; on the client, pass `(id, opts)`.
--- @param src_or_id integer|string Player server ID on server, or dialog/panel ID on client.
--- @param id_or_opts string|CupPromptOptions Dialog/panel ID on server, or prompt options on client.
--- @param opts? CupPromptOptions Prompt options when called on the server.
--- @return boolean
function cup.prompt(src_or_id, id_or_opts, opts)
    local src, id, prompt_opts = cup.args(src_or_id, id_or_opts, opts)
    if type(id) ~= "string" or type(prompt_opts) ~= "table" then return false end

    local body = {}
    if prompt_opts.text and prompt_opts.text ~= "" then
        body[#body + 1] = { type = "html", html = "<p>" .. escape_html(prompt_opts.text) .. "</p>" }
    end

    body[#body + 1] = {
        type = "input",
        id = "value",
        label = prompt_opts.label,
        placeholder = prompt_opts.placeholder or "",
        value = prompt_opts.value or "",
    }

    local on_confirm = prompt_opts.on_confirm
    local confirm_handler = on_confirm and function(data, player_src)
        local payload = type(data) == "table" and data or {}
        local vals = type(payload.values) == "table" and payload.values or {}
        payload.value = vals.value
        return on_confirm(payload, player_src)
    end or nil

    local panel = {
        options = { modal = true },
        title = prompt_opts.title or "Enter value",
        body = body,
        footer = {
            { type = "button", label = prompt_opts.cancel or "Cancel", should_close = true, on_action = prompt_opts.on_cancel },
            { type = "button", label = prompt_opts.confirm or "Confirm", should_close = true, values = true, on_action = confirm_handler },
        },
    }

    if cup.server then return cup.open(src, id, panel) end
    return cup.open(id, panel)
end

--- @section Exports
--- Standalone: other resources use exports.cup:open(...) and so on. Embedded: use the global cup.* directly.

if not cup.embeded then
    for _, name in ipairs({ "open", "update", "component", "close", "style", "items", "toast", "toast_clear", "context", "confirm", "prompt" }) do
        exports(name, cup[name])
    end
end