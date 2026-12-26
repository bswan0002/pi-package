# Browser

Loads the pinned `@howaboua/pi-browser` extension. Remove any separately enabled
copy and the legacy `browser.toml` custom tool to avoid duplicate tools, run
`npm ci`, and restart Pi.

Requires Node.js 22.19 or newer. For Chrome-family browsers, enable remote debugging
at `chrome://inspect/#remote-debugging`. On macOS, start the browser
normally and enable remote debugging there; bundling does not change browser
settings or launch a browser.

On Linux, Browser 0.0.22 prefers Ardia when it is the desktop default, even
if Chrome is running. Ardia controls access through its own permission prompt.
Only the user can grant access. Screenshots require an on-screen tab.
Set `CDP_BROWSER` to keep using a specific CDP browser. Explicit `CDP_HOST`,
`CDP_PORT` or `CDP_PORT_FILE` settings also bypass Ardia discovery.

For Linux CDP browsers, an explicit `start` uses the graphical desktop's configured default
browser. `CDP_BROWSER` overrides that executable. Unsupported desktop entries or
missing desktop information produce an error with recovery guidance rather than
falling back to Chromium; CDP support and a systemd user session are still required.

The tool discovers CDP through `CDP_PORT`, port 9222, or `DevToolsActivePort`.
Set `CDP_PORT_FILE` for a non-standard port file. Use `/browser` to configure
optional SSH hosts; local browser use does not require SSH setup.

In ordinary Pi, call `browser` with `{}` first. In Code/Notebook,
start with `await tools.browser({})`, then pass JSON request strings.
The usual route is `tabs`, then `open`, then `click` or `type` using the returned
`ref_id` and element IDs. Screenshots return local file paths.

This controls browser tabs, not the whole desktop. Ask before consequential
external actions unless already authorized, and never close a shared browser
after a task.

See the [upstream documentation](https://github.com/IgorWarzocha/howaboua-pi-stuff/tree/main/packages/pi-browser)
for full action and remote-host details.

Browser 0.0.18 routes explicit voice-start actions through the Live Voice companion.
This does not start a voice or LAN service while loading the extension.
