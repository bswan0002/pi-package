# fast

Provider-neutral `/fast` shortcut. Currently delegates to the bundled Codex
Provider's `/codex-provider fast` on Codex routes and explicitly opted-in OpenAI Responses routes.
Unsupported routes warn without changing any settings. Provider integrations
own eligibility, persistence, environment overrides, and transport lifecycle.

`/fast` and `/codex-provider fast` change only the current model family in
this Pi session. They turn Fast or Ultrafast off and turn an off family on
as ordinary Fast. Other families and Daybreak stay unchanged. If a run is
busy, the change takes effect when the run ends.

Provider uses the first matching value for each family:

1. `PI_CODEX_FAST` pins the mode and blocks both commands.
2. A session choice, including off, survives a headless or TUI resume.
3. `PI_CODEX_FAST_DEFAULT` sets a launch default that you can override.
4. Trusted folder settings override global settings. Use
   `/codex-provider openai` to edit these persistent preferences.

Both variables accept `1`, `true`, `0`, `false`, or `ultrafast`. Provider ignores
invalid values. To start new sessions with Fast off and allow toggles,
unset `PI_CODEX_FAST` and launch Pi with `PI_CODEX_FAST_DEFAULT=0`.

Provider's resolved fast state appears beside the current model in the style
editor.
The `fast` or `ultrafast` badge means that service tier was requested, not
server-confirmed. Daybreak and base-cost estimates remain in Provider status.
Provider's status shows quota percentages and compact reset countdowns from
the same usage response, using its existing refresh cadence.

Better OpenAI's `/openai-usage`, `/openai-settings`, and `--fast` are removed.
Its old `pi-better-openai.json` files are ignored and may be deleted manually.
Set fast mode through `/fast`, `/codex-provider openai`, or `PI_CODEX_FAST`; no old
standalone preference is imported into Provider.
