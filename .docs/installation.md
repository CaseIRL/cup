# Quick Install

This is built self-contained and can run either as a standalone resource (`cup`) or embedded inside another resource (such as `RIG`).

## 1. Download

Grab the latest release from [CaseIRL/cup](https://github.com/CaseIRL/cup/releases/latest) (or clone the repository) and place it in your server's resources folder.

## 2. Config (`cup/init.lua`)

There isn't much to configure—core settings live in `cup/init.lua` under `cup.settings`:

```lua
cup.settings = {
    debug = true,
    language = "en",
    version_check = true,
}

```

* **`debug` (`boolean`, default `true`):** Controls `cup.debug(...)` output prefixed with `^3[cup]^7` and logs warnings when a function is passed under an unsupported key (such as something other than `on_action`, `on_move`, `on_use`, `on_drop`, or `on_close`). Set to `false` to silence debug/registry warnings.
* **`language` (`string`, default `"en"`):** Language setting in `cup.settings`.
* **`version_check` (`boolean`, default `true`):** When `true` on the server, queries the latest release from `https://api.github.com/repos/CaseIRL/cup/releases/latest` at startup and prints the status (`Up to date`, `vX.Y.Z Available`, `Unable to verify`, or `Version check disabled`).

## 3. Remove Examples (Optional)

If you don't want the example commands (`/cup_*`) in your resource, remove or comment out the example scripts in your `fxmanifest.lua`.

## 4. Standalone vs. Embedded Setup

CUP detects how it is loaded automatically:

```lua
cup.resource_name = GetCurrentResourceName()
cup.server = IsDuplicityVersion()
cup.client = not cup.server
cup.embeded = cup.resource_name ~= "cup"

```

### Standalone (`cup`)

1. Ensure `cup` is started in your server config (`ensure cup`).
2. Call methods from other resources via `exports.cup:<method>(...)` (or `exports.cup.<method>(...)`), passing `src` as the first argument when calling from the server.

### Embedded

1. Copy CUP's files into your resource.
2. In your `fxmanifest.lua`, include `cup/init.lua` in `shared_scripts` (or `client_scripts` / `server_scripts` as appropriate) and add your UI page and NUI assets under `files` / `ui_page` (exact `ui_page` path and NUI asset list aren't specified in `cup/init.lua`).
3. Call `cup.<method>(...)` directly in Lua—exports are only registered when `not cup.embeded`.

## 5. Build Your UIs

Open panels, update components, and register callbacks (`on_action`, `on_move`, `on_use`, `on_drop`, `on_close`, `on_increment`, `on_decrement`, `on_select`) from client or server scripts using `cup.open`, `cup.update`, `cup.component`, `cup.close`, `cup.style`, `cup.items`, `cup.toast`, `cup.toast_clear`, `cup.context`, `cup.confirm`, and `cup.prompt`.

## 6. Preview in Browser

If you are iterating on the NUI/HTML/CSS layout outside of FiveM/RedM, you can open/preview the UI files directly in your browser.