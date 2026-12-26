# Bundled integration patches

## Pi 1.12.0, Browser 0.0.22 and Live Voice 0.1.6

Checked the ten updated npm artifacts against SHA-512 integrity values and
tagged manifests. Compared the published files with their previous versions.
[Pi 1.12.0](https://github.com/earendil-works/pi/releases/tag/v1.12.0)
pins semver 7.8.6 for [GHSA-rfgr-cjwv-66j6](https://github.com/advisories/GHSA-rfgr-cjwv-66j6).
Verified both the package manager's resolved dependency and the corrected
comparator whitespace parser embedded in the CLI runtime chunk. Shell timing
now starts as soon as spawn returns. Radius and Google AI Ultra messaging
changes need no local adjustments.

[Browser and Live Voice](https://github.com/IgorWarzocha/howaboua-agent-stuff/commit/a18740ff1e294a6e37dbd68de4806721dfc97387)
require Pi 1.12.0. Live Voice's published files changed only in package.json,
so the patch carries forward byte-for-byte. The other three patches and
companion pins stay unchanged, including Notes' exact schema 1.6.0.
Linux browser tests exercise desktop selection, an Ardia permission refusal
with a simulated Chrome endpoint available, and explicit CDP overrides.
No browser permission or saved setting changes. Trusted-project Notebook
defaults and nested tool authorization remain in place.

Validated on Linux with Node 24.19.0 using strict npm ci, the full test suite,
typecheck, npm ls --all, VM and Psychoscript TS smokes, and an offline
`pi -e <checkout> --mode rpc --no-session` command listing with a disposable
profile. No live browser, SSH, microphone, LAN, authenticated provider,
macOS, Windows or Bun checks.

## Howaboua 6.1.0

Checked npm SHA-512, version and dependency manifests against tagged source,
release notes and changelogs for all seven updates and three intermediate
releases in [howaboua-agent-stuff](https://github.com/IgorWarzocha/howaboua-agent-stuff).
The [first release](https://github.com/IgorWarzocha/howaboua-agent-stuff/commit/7e6ebccb296a896c1906d580007b93c857f3449d)
covers Conversion 6.0.0, Provider 0.1.5, Browser 0.0.21, Web Run 0.0.16,
imagegen 0.0.22, Wire 0.2.1 and Live Voice 0.1.5.
[Conversion 6.0.1](https://github.com/IgorWarzocha/howaboua-agent-stuff/commit/e0b593eaa3b2344c13f54968158e9726c4c283a6)
excludes OpenAI ChatGPT OAuth from mid-chat reasoning changes.
[Conversion 6.1.0 and Provider 0.1.6](https://github.com/IgorWarzocha/howaboua-agent-stuff/commit/6e08fb447df042fc86363504e8b372942e0c5675)
share Persistent ownership without switching the selected model. Pi peers now
require 1.11.0. Notes stays at 0.0.19. Wire remains transitive. No Roam bundles.

See the [migration guide](../README.md#conversion-61-migration) for notebook
storage, defaults, expiring credits, voice changes and endpoint restrictions.

Rebased the customized modules from tagged TypeScript using the 5.4.3
transpilation procedure below. The upstream layout now uses pi/extensions
and shared modules. Generate each diff from a fresh unpacked npm artifact,
including new files. Check the resulting installation through the Pi loader.

- Conversion keeps exec session replacement, inherited variable stripping for
  custom tools, Option labels, MCP reachability and queued display snapshots
  around the new JS patch executor. Removed TS worker code and temporary
  image handoff logic with the retired tools. Pi still owns nested dispatch.
  Only marked legacy selections with image and audio (including host-deferred
  audio), or complete pre-audio defaults, migrate to combined media. Saved
  omissions and ambiguous lists stay excluded. Fresh defaults stay upstream.
- Provider keeps session Fast, family resolution, footer and Daybreak behavior.
  Precise quota window and reset parsing move to shared wham-quota. Keep native
  transport registration, new redemption controller, prewarming defaults and
  Wire Notes projection. No background system job is configured here.
- Live Voice keeps the paired buttons, lazy loading, state notifications,
  handoff and busy guards. Use upstream runtime implementations where no
  customization remains. Live handoff recordings remain opt-in.
- Notes still needs empty-call discovery and inactive empty-whitelist defaults.
  Both hunks replay unchanged. Existing whitelists and trusted choices win.

204 passing tests, zero skips. Clean strict install and patch replay, real Pi loader, typecheck, full dependency
tree, VM smoke and Psychoscript TypeScript syntax smoke on Node 24.19.0.
Synthetic coverage includes cross-session trusted notebook storage with nested
writes denied, untrusted isolation, missing interpreter fallback, tool revocation,
OAuth reasoning gates, saved media, explicit provider/voice settings and URLs.
The TS smoke exercises the supported interpreter, which does no type checking.

Unrun live checks include authenticated provider requests, credit redemption,
system scheduling, real voice/LAN, MCP/CDP, video conversion, Windows/macOS,
Bun, Node 22/23 and normal-stack Regent/Rex handoff. No user profile was used.

## Pi 1.11.0

Verified all eight used Pi 1.11.0 npm artifacts against their SHA-512 integrity
and tagged dependency manifests at `968e93846beaa5c881d32ed95dd8b7be072e323f`.
Reviewed the [official release](https://github.com/earendil-works/pi/releases/tag/v1.11.0)
and each package changelog. Update the three direct development pins and their
Pi dependency graph. Pi requires minimatch 11.0.13; retain the existing compatible
glob helper lock rather than refreshing unrelated packages. All eight used
Howaboua releases are unchanged, including transitive Wire. Their exact nested
schema requirements stay intact. The production peer minimum remains 1.10.0:
no production code now requires a newly added API.

Pi owns retirement of replaced ModelRuntime instances and completion of their
pending credential writes. This package neither creates those session runtimes
nor uses the removed normalizeUnicodeSpaces helper option. Typed model catalogs
separate chat, classifier and image APIs and reject mismatches. Provider-owned
API implementations retain precedence; explicit Astra/Sol catalog overrides,
Provider scopes and custom routes continue through existing integration tests.
Radius recommendations apply only after explicit scope/session/saved choices;
this update does not sign in, configure a gateway or enable billing/services.
New direct-call error guidance does not admit a tool missing from the active
loadout. Literal leading @ and Unicode-space paths now survive Pi file tools.

All four Howaboua patches apply unchanged under a clean strict npm ci. Existing
coverage exercises the actual bundled Pi loader, Fast launch/session/resume/fork,
Notes whitelist, native patch snapshots/matching, exec session environment,
voice controls, restrictive audio migration in all five modes and runtime tool
revocation/isolation. Focused synthetic tests cover exact file paths, missing-tool
guidance versus denial, chat/classifier/image separation and invalid APIs,
credential-free model configuration, idempotent disposal, recommendation bounds
and explicit model scope. No user settings or independent safeguards change.

Validation: 218 tests pass with zero failures/skips; typecheck, npm ls --all,
VM and TS runtime smokes pass.
Unrun: real OAuth refresh/credential persistence, authenticated provider/catalog
and Radius billing flows, real MCP/CDP, microphone/LAN, Windows/macOS/Bun and
normal-stack Regent/Rex handoff. Runtime disposal checks here do not simulate an
in-flight OAuth token rotation; that lifecycle remains covered by upstream tests.
All local data and profiles are synthetic.

## Howaboua 5.5.0 and companions (2026-12-17)

Verified published SHA-512 artifacts and version/dependency/peer manifests against
upstream `f8d64bb900f00d3924931cb63f2f6ae2e0cc3ba1`
([release #674](https://github.com/IgorWarzocha/howaboua-agent-stuff/pull/674)).
Conversion is 5.5.0, Browser 0.0.20, imagegen 0.0.21, Provider 0.1.4,
Web Run 0.0.15, transitive Wire 0.2.0 and Live Voice 0.1.4. Pi stays 1.10.0;
Notes stays 0.0.19 with its older exact schema. Companion schema pins now use
1.10.0. Conversion adds upstream optional `psychoscript` 0.20.0 and its Acorn
dependency; no Agent Bridge module is installed.

Settings commands change to `/pcc` and `/openai-codex`. The local `/fast` dispatch
and loaded-extension detection follow these names without changing supported
session/launch preferences. Provider offers intelligent connection prewarming,
Off by default. Its native quota countdown replaces our display formatter;
retain the independent precise-duration and relative/millisecond reset parsing
fixes, Daybreak label and custom Fast footer ownership.

VM Code remains the default. Explicit Code/VM/TS selections remain supported;
Psychoscript Code and Notebook are optional Node 24+/Bun 1.4+ interpreter modes.
Unsupported saved modes remain selected but inactive rather than silently
falling back. Notebook accepts TypeScript syntax without checking types, writes
checkpoints and supports isolated concurrent cells. Reset retains disk data that
other sessions can reference. Conversion also updates VM promise/worker cleanup,
TS checkpoint retries, shell ordering/start cancellation and large patch parsing.
Wire adds developer-context exports; Browser/imagegen/Web Run switch to compiled
JS; Voice reduces buffering and preserves LAN completion events under load.

Agent Bridge/private MCP changes are confined to upstream `apps/agent-bridge`
and its private application dependencies. None of the seven published packages
imports that application. No bridge/backend/listener/configuration is added or
started here. Psychoscript receives a host-defined tool catalog and routes calls
through the existing delegate, preflight and Pi authorization pipeline; its
interpreter `require` resolves host globals rather than Node modules. Synthetic
checks cover absent process/fetch, rejected Node-module resolution, tool revocation
through saved handles, explicit denial, session separation and notebook resume.
This is scoped regression coverage, not an exhaustive interpreter security audit.

Ported only existing customized modules from exact tagged source as described
below. Kept exec/session environment stripping, Notes whitelist, scoped Fast,
native notebook patch matching and snapshots, voice controls and audio admission.
The audio migration guard still excludes narrowed/ambiguous saved selections in
all five modes. Snapshots now consume upstream parsed actions within the original
mutation queue. Background-shell rendering retains Mac shortcut labels while
using upstream redraw caching. No default permission, credential, user setting,
listener or independent isolation safeguard changes.

Validation: clean strict install, 214 passing tests (zero failures/skips) with actual Pi package/extension
loader, typecheck, dependency tree, VM and TS smokes, standalone adapter import,
synthetic interrupted delivery, all five modes' restrictive saved selections and
companion eligibility, and both Psychoscript runtime/checkpoint admission tests.

Unrun: authenticated provider/compaction/audio, real microphone/playback/LAN,
CDP/live MCP, Windows/macOS/Bun, large-scale memory/throughput benchmarks and
normal Provider/Conversion Regent/Rex handoff. No real backend or user profile is
used. Optional-mode checks run on Node 24 with the upstream optional package.

## Howaboua 5.4.3, Provider 0.1.3, Wire 0.1.1 and Live Voice 0.1.3

Verified npm SHA-512 artifacts and tagged manifests/changelogs. Conversion,
Provider and Wire tags resolve to `79126405b3dfa39e516df177a705d18c1bae6f96`;
Live Voice resolves to `15425312b752a775cfcc6c4e7cc917d4b403188a` in
[howaboua-agent-stuff](https://github.com/IgorWarzocha/howaboua-agent-stuff).
Pi stays 1.10.0 and other Howaboua pins stay unchanged. Live Voice's upstream
schema requirement advances to 1.10.0; no unrelated dependency is added.

Conversion 5.4.2 fixes adapter imports outside Pi's loader, permits larger nested
previews, avoids retaining images only inspected within a cell, and observes
steering during Code exec/wait without cancelling the cell. Returned images
remain in history. Provider 0.1.2 adds native audio attachments and prompt
connection preparation, corrects compaction/history projection and Lite request
settings, and adds an optional 8k kept-user-message budget (64k remains default).
Conversion 5.4.3/Provider 0.1.3 update dependencies. Wire 0.1.1 leaves interrupted
in-flight developer messages with Pi instead of duplicating them on retry;
durable pending delivery still deduplicates on reload/resume.

These releases minify shipped JavaScript; Live Voice also replaces runtime
TypeScript with compiled JavaScript. The larger patches reconstruct only modules
that need existing custom behavior from exact tagged TypeScript, using pinned
TypeScript 6.0.3 `transpileModule` with ES2022, ESNext and
`rewriteRelativeImportExtensions: true`. Voice declaration changes use
`transpileDeclaration` with the same options. Apply custom changes to that
readable output and generate patch-package diffs against pristine npm artifacts;
do not patch minifier variable names or reintroduce runtime TS. All other
modules retain their published bytes. This accounts for the large diff without
replacing the package entry points or adding a build dependency.

Retained behavior includes current-session exec environment and inherited-variable
stripping, Fast session/launch/resume/fork rules, quota/footer integration,
notebook snapshots and native patch matching, Notes whitelist, Pi nested
selection/validation/guards, isolation, and the narrowed/ambiguous saved-selection
audio migration safeguard from #56. Updated Provider registration retains native
audio admission, prompt handshake and request-serialization ownership.

Live Voice Native Audio Dictation and Send on finish remain disabled by default.
Explicit opt-in attaches recordings to the draft for a capable matching Provider
host; text dictation remains the fallback. Upstream retains submitted recordings
for seven days by default. The custom Dictate button now follows this selection
and observes native start/stop state so its paired controls remain synchronized;
busy LAN audio, host/TUI eligibility and active-recording gates remain effective.
Loading the package starts no microphone or LAN service. No user configuration,
permission default or independent safeguard is changed.

Validation includes strict clean installation of all four patches, the full
suite (194 passing, zero failures/skips) including Pi's actual extension loader,
typecheck, complete dependency
tree validation, VM persistence/reset/admission/isolation and TS typed
persistence/session smokes. Synthetic regressions cover direct Node adapter
import/invocation, interrupted delivery/reload deduplication, native audio
defaults/eligibility/busy gates and control state, plus installed JS contents.
Existing saved-session, Fast, exec, Notes and patch-display regressions remain.

Unrun: authenticated provider/compaction/audio requests, actual microphone,
playback, transcription, LAN/CDP/live MCP, Windows/macOS terminals and the
normal Provider/Conversion Regent/Rex attach/detach handoff. No authenticated
scratch environment was used. All exercised profiles and session data are synthetic.

## Howaboua 5.4.1 and Provider 0.1.1 (2026-12-12)

Verified published SHA-512 artifacts, tagged manifests and exact changelogs.
Conversion 5.4.1 and Provider 0.1.1 tags resolve to
`b0487bf5d0dcf0431cbfc76f26c4a6d75a08e414` ([release #657](https://github.com/IgorWarzocha/howaboua-agent-stuff/pull/657));
Wire 0.1.0 resolves to `defdf64523534bdee9075c0786314c2e9dfe1f26`
([release #655](https://github.com/IgorWarzocha/howaboua-agent-stuff/pull/655)).
Reviewed retry parity [#651](https://github.com/IgorWarzocha/howaboua-agent-stuff/pull/651),
Astra audio/Persistent and TS compiler changes [#654](https://github.com/IgorWarzocha/howaboua-agent-stuff/pull/654),
and native catalog/MCP discovery [#656](https://github.com/IgorWarzocha/howaboua-agent-stuff/pull/656).
Pi stays at Ben's existing 1.10.0 baseline. Only Conversion, Provider, transitive
Wire and the two required nested schema pins change in the lockfile. Other
Howaboua versions and older exact schema requirements remain untouched.

Upstream now implements the local GPT-6.3 Astra Responses Lite recognition and
priority-only Fast cap exactly; remove only those two superseded patch hunks.
Port all other custom behavior: session/launch Fast precedence, per-family choices,
resume/fork separation, pinned-environment refusal, idle deferral, quota/footer
integration, current-session shell environment and inherited-variable stripping,
MCP readiness, snapshots and Ben's native notebook patch-call matching. Preserve
the media admission safeguard through the new activation logic. Notes and Live
Voice patches are unchanged. Native registration retains Pi's Astra/Sol image
and reasoning metadata while explicit `models.json` overrides remain authoritative.

Audio adds `read_audio` for a capable model with an active matching Provider host.
It reads only an invoked local file; no microphone, audio service or account is
started. The local migration guard adds audio only when a saved pre-audio selection
contains the complete old nested and native file/shell default sets. Narrowed, empty and ambiguous
legacy selections do not acquire audio. Fresh defaults remain upstream; current
explicit deselection and recorded host-deferred admission are preserved. Availability, model scope, Pi tool eligibility and nested
validation/guards remain authoritative; no allowlist or isolation bypass is added.
Tests cover host suppression/restoration, excluded/unavailable tools, synthetic WAV
reads, cancellation, and audio/text/image ordering. Only the exact combined-audio
400 error permits upstream history trimming; unrelated errors do not.

`/persistent` is Off until selected, requires an idle supported model with owned
transport, and records the choice on the current session branch without rewriting
the usual thinking level. Forks do not inherit it. Its sleep tool is added only
while selected; existing active tools are preserved and sleep is hidden on Off.
Retry parity honors explicit maximum delay settings, requires server advice for
overload/capacity retries and keeps terminal quota errors terminal. No long retry
wait or authenticated request is needed for synthetic validation. MCP prompt
projection now includes recorded connecting server namespaces without mutating
saved prompts. The TS compiler uses its owned stdio transport.

Validation on Node 24.19.0/npm 11.9.0: clean strict `npm ci` replays all four
patches; all 188 tests pass with zero failures/skips, including Pi's actual
package/extension loader; typecheck; `npm ls --all`; VM persistence/reset,
admission/isolation and TS typed persistence/session smokes. New tests cover the
above contracts and real Fast session-file forks. Initial failures were three
incomplete test contexts lacking the now-required session history; fixtures now
supply it without changing production behavior.

Unrun: authenticated provider/audio/compaction/retry calls, live MCP/CDP/microphone
or LAN activity, Windows/macOS terminals and normal-stack Regent/Rex handoff.
Saved-session regressions exercise VM, Code and TS with every tool registered:
pre-audio narrowed, almost-complete, empty and complete defaults; unmarked legacy
lists; current exclusions; deferred audio; repeated activation and file resume.
The original upstream migration failed nine narrowed/ambiguous cases; the guard
keeps their audio exclusion without a new preference or allowlist.
All profiles, audio and session data are synthetic. No credentials, user config,
permissions, services or deployment state are changed.


## Pi 1.10.0 and GPT-6.3 Astra

The bundled Codex provider registers `gpt-6.3-astra` from the Pi 1.10.0 model
catalog. Its patch uses the Responses Lite route for GPT-6.3 Astra and maps the
Astra Ultrafast setting to Fast (`priority`) for this model. Both rules match
`@howaboua/pi-codex-provider` 0.1.0.

## Pi 1.9.1 compatibility (2026-12-11)

Verified [Pi v1.9.1](https://github.com/earendil-works/pi/releases/tag/v1.9.1)
at `85d8aa1104042064da11f68c1f77cbd931dbb769`, all eight tagged package manifests
and changelogs, and SHA-512 integrity of the published npm artifacts.
The eight used Pi baseline packages move from 1.9.0 to 1.9.1. The existing >=1.9.0
peer minimum remains valid. Howaboua versions, patches and their exact nested
schema requirements stay unchanged; no unrelated resolved dependency changes.

MCP stdio shutdown now destroys lingering output streams at its deadline when
an escaped descendant holds a launcher's pipes open. Windows host-exit cleanup
also terminates wrapper process trees. A synthetic POSIX wrapper/escaped-child
test verifies bounded close, idempotency and refusal to send after closing.
The fixture uses no configured server or credentials and explicitly cleans up
its child. Existing Conversion MCP admission and dynamic tool checks remain.

Pi now includes the current model identity in its system prompt, including after
model switches. Session exports count the same usage as `/session`. TUI width
measurement and streaming Markdown rendering improve, and Bun updates preserve
the launcher shebang. Radius membership is optional; this update does not sign
in, enable a provider or rewrite user settings. No local compatibility override
or safeguard change is needed. The media admission and current-session exec
patches remain intact.

Validation: strict clean `npm ci` with all four patches; 149 tests passed with
zero failures/skips, including the real package/extension loader; typecheck,
`npm ls --all`, VM/TS smokes and diff checks passed on Node 24.19.0/npm 11.9.0. Isolated TS installs use the writable workspace npm cache.
Windows process-tree cleanup, Bun updater behavior, interactive terminal resizing,
authenticated providers/Radius, live MCP/CDP/audio/LAN and normal-stack Regent/Rex
handoff are not exercised in this Linux synthetic run.


## Pi 1.9.0 and Howaboua 5.3.0 (2026-12-10)

Verified [Pi v1.9.0](https://github.com/earendil-works/pi/releases/tag/v1.9.0)
at `1a6ac0bd5f435e21e35f1f9314ac24765664820d` and
[Howaboua release PR #648](https://github.com/IgorWarzocha/howaboua-agent-stuff/pull/648).
The six Howaboua release tags resolve to its merge commit
`a0a242450160e7667a7a962442e7a8eed6f2476b`. Tagged versions, dependencies and
peer requirements match npm; published artifacts pass SHA-512 integrity checks.

All eight used Pi packages move to 1.9.0. Conversion is 5.3.0, Browser 0.0.19,
imagegen 0.0.20, Provider 0.0.2, Live Voice 0.1.2 and transitive Wire 0.0.2.
Web Run 0.0.14 and Notes 0.0.19 remain pinned, with their existing older schema
versions. Peer minima rise to 1.9.0 because the updated upstream companions require
it. No unused package is added and unrelated resolved dependencies stay unchanged.

Pi adds `api()` discovery, defaults codemode's inline budget to zero, exposes tool
output schemas, and routes MCP schemas unsuitable for provider declarations through
codemode. MCP cleanup and OAuth callback validation improve. Model rank/labels and
the optional Google AI Ultra provider need no local configuration. Bedrock rejects
custom fetch overrides; this package supplies none. Upstream defaults are retained.

Conversion renames discovery `help` to `empty`; Notes/history is the only local
bundled integration needing that contract migration. Browser's deferred discovery
request uses `{discovery: true}`. Startup/tool prompts and successful shell output
are more concise. Background-shell count queries/events are read-only and scoped
by session; execution, collection and termination retain their existing ownership
rules. Runtime/session cleanup and bounded completion retention stay upstream.

The new media handoff otherwise re-admits `view_image` after `view_media` disappears,
even for an explicitly excluded saved selection. A narrow Conversion patch computes
normal admission first and remembers only an actually suppressed `view_image` for
restoration. Tests cover admitted and excluded selections over repeated refreshes.
This keeps the existing tool permission boundary without adding a tool or override.

Provider's update is dependency-only; Wire selects an active developer-delivery
host. Live Voice adds shutdown/disposal cleanup; the paired local controls and
lazy setup/admission paths remain patched. Existing exec-session environment,
MCP readiness, patch snapshots, quota/Fast, voice guards and Notes inactive/empty
whitelist safeguards are preserved. No credentials, user files, remote services,
provider opt-ins or tool permissions are changed.

Validation on Node 24.19.0/npm 11.9.0: clean strict-patch install, all 148 tests
(no skips) including Pi's real package manifest/extension loader, typecheck,
`npm ls --all`, VM and TS smokes. The cloud's default npm cache prevented isolated
TS dependency installation; rerunning with a writable workspace npm cache passed.
No runtime isolation or install policy was changed.
Targeted regressions cover media admission, real background-shell counts/query
non-mutation/ownership/shutdown, Notes discovery and inactive gates, and Browser's
new discovery request. Existing tests cover migrations, explicit settings, model
whitelists, nested guards, encrypted replay and current-session shell environment.

Unverified: authenticated provider calls, real CDP/browser sessions, audio hardware,
LAN/remote voice, macOS/Windows terminals, and normal-stack Regent/Rex
headless → Attach → detach → headless handoff. No authorized authenticated scratch
setup is available here; Regent's extension-isolated fixture cannot cover this stack.



## Howaboua 5.2.0 split (2026-12-06)

Verified [upstream release PR #638](https://github.com/IgorWarzocha/howaboua-agent-stuff/pull/638)
and tagged manifests/changelogs at `596ca1aa8a11252a0d8ac1025f31362e8a55757f`.
Published SHA-512 artifacts match npm integrity; tagged versions, dependencies,
peer requirements and exports match the published packages.

Update Conversion 5.1.3 → 5.2.0, Browser 0.0.17 → 0.0.18 and imagegen 0.0.18 →
0.0.19. Add Provider 0.0.1 for the extracted native transport and Live Voice 0.1.1
to retain existing local OpenAI voice. Wire 0.0.1 is an exact transitive protocol
dependency of Conversion and Provider, without a redundant direct package pin.
Pi remains 1.8.0, Web Run 0.0.14 and Notes 0.0.19. Peer minima rise to >=1.8.0
because the new upstream packages require it. Keep unrelated resolved dependencies;
required transport changes include OpenAI 7.66.0, Provider's ws 8.23.1 and
Conversion's undici 8.14.0.

The bundled factory registers Provider before Conversion and then the lazy voice
shell. Provider owns native transport, Fast, usage and encrypted checkpoints;
Conversion owns execution/tool presentation. Both read supported legacy settings;
new Provider edits are sparse and leave Conversion's original document intact.
Toolkit settings use `toolkitScope` and `ui.toolkitStatusLine` on subsequent saves.
Fresh toolkit scope is upstream **All**, with VM execution; explicit per-model Off,
selected scopes, tool admission/guards and nested restrictions remain authoritative.
Toolkit All does not grant Provider features to custom Responses routes: transport,
Fast and encrypted replay require explicit Provider model opt-in. Pi compaction
remains the fresh default and Notes retains its inactive, empty-whitelist patch.

Patch ownership now follows the split:

- Conversion: bounded patch-display snapshots, Mac shortcut labels, exec/wait MCP
  readiness, and PR #50's current-session shell environment fix. TS/custom workers
  continue dropping inherited session IDs/files. No isolation bypass is added.
- Provider: quota reset timestamps/countdowns, footer Fast-state publication and
  `/codex-provider fast`. The toggle checks Provider policy, preserves other model
  families and trusted-folder scope, honors environment pins, writes a sparse
  preference, and defers runtime changes until idle.
- Live Voice: the existing paired local OpenAI buttons, asynchronous start/stop
  guard, controller status and handoff transitions. A lazy facade keeps the buttons
  available before runtime load; actions retain upstream setup/admission paths.
  Legacy tool registrations remain OpenAI-scoped. Loading does not start a voice
  call, LAN listener or remote connection; no account or permission is configured.
- Notes: unchanged 0.0.19 inactive/empty-whitelist safeguard.

Browser uses empty-call discovery and rejects the old magic `help` string. Its
explicit voice-start routes to Live Voice. Imagegen now binds `tools.imagegen`,
reports usage and preserves Codex/API preferences. MCP members group beneath server
functions; only admitted members enter each group and execution still passes Pi's
validation/guard pipeline. VM nested-failure records now include `tracedCount`.

Validation uses disposable profiles and synthetic tools/auth data: strict `npm ci`,
full tests (including Pi's real loader), typecheck, `npm ls --all`, VM and TS smokes.
Targeted tests cover split legacy migration/idempotency and trust, sparse edits,
Provider-before-toolkit registration, matching-route encrypted replay and refusal,
Wire/Notes cancellation, Fast idle/environment/model policy, grouped MCP admission,
voice setup without network/listeners, browser selection and imagegen routing.

Not exercised: live provider/native-WebSocket requests or encrypted API compaction,
real microphone/speakers/voice handoff, CDP desktop control, LAN/remote connections,
macOS/Windows UI or helper execution. No authorized authenticated Regent/Rex scratch
setup was available: normal-stack headless → Attach → detach → headless handoff was
not run. Regent's standard `--no-extensions` fixture cannot cover this stack.

## Pi 1.8.0 compatibility (2026-12-03)

Update the three development pins and five existing Pi baseline dependencies to
**1.8.0**. Verified all eight tagged per-package changelogs, published manifests
and SHA-512 npm artifact integrity. The
[official tag](https://github.com/earendil-works/pi/releases/tag/v1.8.0) resolves to
`867444aa64f64a5dd69efe74a620530fa5fd37ea`. All five Howaboua pins remain current
and unchanged; peer minima stay **>=1.7.0** because no integration needs a new API.
Both custom patches, including PR #50's exec-session environment fix, are byte
identical. VM Code/Pi compaction defaults, supported saved settings, Notes
inactivity, whitelists, native admission/guards and runtime isolation are retained.

Published manifest changes add the already-used schema 1.8.0 to coding-agent and
MCP, update their Pi links, and require cross-spawn 7.1.2 and minimatch 11.0.9.
The latter requires nonrecursive-glob-match >=1.1.0. The lockfile includes only
those required changes; Howaboua schema pins remain intact. These upstream fixes
harden Windows command spawning and pathological glob handling; no permission
policy or security protection is relaxed locally.

Reviewed the [coding-agent breaking changes](https://github.com/earendil-works/pi/blob/v1.8.0/packages/coding-agent/CHANGELOG.md):

- Windows Git Bash's `getShellConfig()` uses an environment command transport.
  Conversion reads only its `shell` field and constructs its own invocation;
  there is no local consumer appending commands to the changed Pi `args` field.
  Its existing exec/session environment patch needs no adaptation. Actual Windows
  execution remains untested; this does not claim to fix Conversion's independent
  Windows command-length behavior.
- `SessionManager.open()` now defaults new/forked/cloned sessions to cwd storage
  unless a custom directory is explicit. No repository or bundled Howaboua call
  relies on its old implicit-directory behavior. Update the resume test fixture
  for `getCustomSessionDir()` and test out-of-directory resume by path. Disposable
  real session-manager tests cover default storage, explicit custom storage and
  changed cwd without moving the existing file.
- OpenRouter chat image models use `openrouter-chat-images`; `openrouter-images`
  now means `/images`. No bundled integration hardcodes the old API. An offline
  provider test verifies saved old catalogs migrate and modern mixed catalogs
  retain their explicit APIs. Custom models.json entries for chat image models
  require the new API name; no user configuration is read or rewritten here.

[AI](https://github.com/earendil-works/pi/blob/v1.8.0/packages/ai/CHANGELOG.md)
adds session IDs for image/classifier calls and provider replay/retry fixes.
[MCP](https://github.com/earendil-works/pi/blob/v1.8.0/packages/mcp/CHANGELOG.md)
adds stateless protocol fallback and config schema; existing initialization stays
first by default. [TUI](https://github.com/earendil-works/pi/blob/v1.8.0/packages/tui/CHANGELOG.md)
fixes input, autocomplete and rendering, and codemode fixes local tools/console
bindings. No custom integration changes are required for these additions.

The existing stdin custom-tool fixture now consumes its input before exiting,
preventing an EPIPE race while retaining its session-environment assertion.

Validation on Linux/Node 24.19.0: strict clean `npm ci`, `npm test` (139 tests),
`npm run typecheck`, `npm ls --all`, `npm run test:vm` and `npm run test:ts`.
The suite uses Pi's manifest loader for all 11 extensions and the real exec bridge
for persisted/in-memory/no-session and TTY cases; TS workers/custom tools drop
inherited session variables. VM/TS smokes cover persistence, reset/session
boundaries, revoked handles, preflight denial and host isolation. Runtime bootstrap
uses a writable workspace npm cache. Live providers/accounts/MCP servers, actual
graphical browser/terminal restart, Windows/Bun and memory-pressure reset are not
exercised. No deployment, publication or user-machine configuration changes.

## Exec session environment (2026-12-02)

Conversion's `exec_command` copies Pi's process environment into every shell.
It never sets `PI_SESSION_ID` or `PI_SESSION_FILE`, so commands see whatever
session an outer Pi left behind, or none. Tools that identify the calling Pi
session from these variables, such as regent, then refuse or misattribute
commands. Pi's own bash tool deletes both inherited values and sets the current
session before every command; this patch makes conversion do the same.

Each `exec_command` start, including Code/VM nested calls and TTY sessions that
`write_stdin` later drives, removes the inherited pair and sets
`PI_SESSION_ID` from the current session manager. `PI_SESSION_FILE` is set only
for a persisted session, exactly as Pi's bash tool does, so an in-memory session
exposes its ID but no file. An exec with no session leaves both unset. TS
Notebook workers and Code-mode custom tools cannot follow the current session,
so they drop the inherited pair instead of passing it on. No other variable
changes, and no tool permission or runtime isolation is relaxed.

Tests run commands through the real exec tool and bridge with a parent session
in the environment: a persisted session replaces both values, an in-memory session
keeps only its ID, no session leaves both unset, and a TTY session read through
`write_stdin` sees the current session. Custom tools and a TS cell that spawns
`/bin/sh` see neither inherited value. Validation on Node 24.21.0: clean `npm ci`
with strict patch application, `npm test` (137 tests, one Linux-only skip),
`npm run typecheck`, `npm run test:vm` and `npm run test:ts`. A real Pi started
with fake inherited values printed its own session ID and file through VM Code
`exec`. VM Code needs no change because its cells have no host process access.

## Conversion 5.1.3 and Browser 0.0.17 (2026-11-28)

Update these two packages together. Browser requires conversion >=5.1.3, and
conversion pins Browser 0.0.17; both now require Pi >=1.7.0 and schema 1.7.0.
Raise the three Pi peer minima accordingly. All eight Pi baselines remain 1.7.0;
imagegen, Web Run and Notes stay pinned. No unrelated dependency versions change.
Verified npm artifact SHA-512 integrity and byte-identical tagged changelogs at
`abba1eec9c96608463f595ea5e1301d14a4fbab2`:
[Conversion](https://github.com/IgorWarzocha/howaboua-pi-stuff/blob/abba1eec9c96608463f595ea5e1301d14a4fbab2/packages/pi-codex-conversion/CHANGELOG.md),
[Browser](https://github.com/IgorWarzocha/howaboua-pi-stuff/blob/abba1eec9c96608463f595ea5e1301d14a4fbab2/packages/pi-browser/CHANGELOG.md).

The approved breaking migration removes Structured mode and maps saved `normal`
to VM Code. Remove both local config-contract overrides: fresh execution follows
upstream **VM Code**, and compaction follows upstream **Pi** rather than Compact
V2. The package loader is a thin delegate and the shared package-config overlay
has no Conversion fields to override. Explicit supported saved modes and
compaction choices remain intact, as do trusted-project precedence and unrelated
settings. Installation itself does not migrate user settings. The distinct Notes
inactivity/empty-whitelist patch remains as an activation safeguard; this paired
update does not enable Notes or broaden its scope.

Rebase the 21 remaining dist patch targets. The fast-status suppression hunk
follows upstream's renamed model-scope fields; quota countdowns, snapshot diff
display, fast events/command lifecycle, Mac shortcut labels and voice controls
retain their behavior. No custom tool permission or runtime isolation is relaxed.

Upstream model scopes now support exact provider/model Default/On/Off rules and
Selected scope. Legacy provider opt-ins seed compatible models on activation;
explicit rules, Selected scope and trusted-project shadowing constrain migration.
Nested adapter tools now use Pi's native execution pipeline and preserve recorded
selections. Older sessions without nested-selection records regain upstream
optional tool defaults, subject to Pi's callable tools, allowlists and guards.
The release also fixes shell-completion delivery, partial-patch recovery,
headless cache diagnostics, VM closing-brace guidance and stream verbosity.
Browser uses the Linux graphical desktop's default application while preserving
CDP_BROWSER override and refusing unsafe/unsupported desktop Exec commands.

Regression coverage checks fresh/global/project defaults, supported saved settings,
idempotent normal-to-VM migration, model-specific opt-in/Off/Selected rules,
legacy provider seeding, project trust, and retained nested selections. Owned
nested calls run through Pi's actual validation/guard pipeline; missing admission,
blocked/invalid calls, closed scopes and missing dispatchers cannot fall back to
direct execution. Scope close drains in-flight native calls before outer yield.
Browser tests exercise the shipped start entrypoint with only process/CDP
boundaries stubbed, real disposable desktop entries and both default/override
selection; no actual browser or systemd unit is started.

Validation on Node 24.19.0: strict clean `npm ci`, all **131 tests** passing
(including all 11 extension loader entrypoints), `npm run typecheck`,
`npm ls --all`, `npm run test:vm` and `npm run test:ts`. The
smokes cover cross-cell persistence, reset/session boundaries, revoked tools,
preflight denial and VM host isolation. Live accounts/providers, actual graphical
browser startup, real shell completion wake-up, Windows/Bun and memory-pressure
reset are not exercised. All filesystem fixtures are disposable; no user-machine
configuration is read or changed.

## Pi 1.7.0 compatibility (2026-11-27)

Update the three development pins and five existing Pi dependencies to **1.7.0**.
Reviewed all eight tagged per-package changelogs and published manifests, and
verified SHA-512 integrity for all eight npm artifacts. The
[release tag](https://github.com/earendil-works/pi/releases/tag/v1.7.0) resolves to
`fb0fe823539f6d04850f6e34748c01f01f212e1f`. Manifest changes are only existing
Pi-to-Pi version links; no packages are added or removed. All five Howaboua pins,
both custom patches and Pi peer minima **>=1.6.1** stay unchanged. Howaboua's
published schema pins remain 1.6.0 (Notes) and 1.6.1 (the other four); Pi AI and
agent-core use schema 1.7.0. The `@howaboua/pi` voice namespace is not a dependency.

The [coding-agent changelog](https://github.com/earendil-works/pi/blob/v1.7.0/packages/coding-agent/CHANGELOG.md)
removes install reporting, `enableInstallTelemetry`, its getter/setter and
`PI_TELEMETRY`. Repository integrations and bundled Howaboua code have no callers,
so no compatibility shim or settings rewrite is needed. Terminal resume preserves
profile and restriction/resource flags and consumes its token before launching
children. New tests exercise the actual argument parser and resume command with
restricted tools, extension/resource choices and a separate disposable profile;
they verify no API key is included and refuse changed-cwd or unpersisted sessions.
A regression checks that excluded `!!` output contributes neither LLM messages
nor compaction estimates. No runtime permissions or trust settings are changed.

[AI](https://github.com/earendil-works/pi/blob/v1.7.0/packages/ai/CHANGELOG.md)
adds image options, Radius image support and image-output pricing, and fixes
provider reasoning/cache behavior. [TUI](https://github.com/earendil-works/pi/blob/v1.7.0/packages/tui/CHANGELOG.md)
adds resume helpers and fixes key hints and Kitty rendering. The five other
package changelogs have empty 1.7.0 sections. No local API adaptation is required;
custom defaults, Notes inactivity/whitelists, explicit tool admission and
compaction integration remain covered by the existing suite.

Validation uses Node 24.19.0: clean `npm ci` with strict patch application,
`npm test` (126 tests), `npm run typecheck`, `npm ls --all`, `npm run test:vm`
and `npm run test:ts`. The suite discovers all 11 extensions through Pi's actual
manifest loader and exercises bundled editing/composition and patch regressions.
Runtime smoke checks cover VM/TS persistence, session/reset behavior and VM
tool revocation/preflight denial/host isolation. TS bootstrap uses the writable
workspace npm cache. Live providers/accounts, actual terminal restart/rendering,
Windows/Bun and memory-pressure reset are not exercised.

## Conversion 5.1.2 and companions (2026-11-26)

Update conversion **5.1.0 → 5.1.2**, browser **0.0.15 → 0.0.16**, imagegen
**0.0.17 → 0.0.18**, and Web Run **0.0.13 → 0.0.14**. Pi stays **1.6.1** and
Notes stays **0.0.19**. Raise the three Pi peer minima to **>=1.6.1** to match
the new published requirements. The four updated packages pin schema 1.6.1;
Notes still resolves schema 1.6.0. No other package versions change.

Reviewed the tagged conversion changelogs for
[5.1.1](https://github.com/IgorWarzocha/howaboua-pi-stuff/blob/2ac3b73f99ec61f4223638e49f8fdee118569df0/packages/pi-codex-conversion/CHANGELOG.md)
and [5.1.2](https://github.com/IgorWarzocha/howaboua-pi-stuff/blob/5b641f0a7c7c93c53f9e9cda6abef498fc1441ef/packages/pi-codex-conversion/CHANGELOG.md),
companion changelogs, manifests and published artifact diffs. Verified SHA-512
integrity for all nine old/intermediate/new artifacts used in the comparison.

5.1.1 removes the public prompt-mode broker and VM/TS `yield_control`, adds VM
binding inventory and idle memory reset, preserves disabled native tool choices,
updates TS compiler bootstrap, and improves reasoning replay, notices and native
compaction replay. Notes' optional broker import catches the removed export and
keeps ordinary guidance. 5.1.2 improves shell completion guidance and lexical
binding guidance. Companion errors become shorter and redact provider/auth
internals. These changes require no new permissions or runtime isolation bypass.

Rebase all 22 patch targets on shipped dist files. The custom fast-status hook
now reads the renamed `codexOrConfiguredResponses` route field. All other custom
patch additions/removals retain their semantics; the Notes patch is unchanged.
TS Notebook/Compact V2 defaults, inactive Notes, saved whitelists, explicit tool
admission, lazy browser startup, voice controls and snapshot display remain.

Update tests for renamed runtime-plan APIs, TS Notebook client/label and upstream
error text. Add regressions for disabled tools across model changes/reload and
hidden declarations in native compaction replay. VM smoke checks retained
bindings, manual reset retaining store, session reset clearing store, removed
yield helper, authorization failures and host isolation. TS smoke uses the
current notebook client. The manifest-loader test exercises all bundled extension
entrypoints, and existing migration/default/Notes rollover coverage remains.
Validation: clean `npm ci` applies both patches with `--error-on-fail`; all 123
tests pass, along with `npm run typecheck`, `npm ls --all`, `npm run test:vm`
and `npm run test:ts` on Node 24.19.0. TS bootstrap uses a writable workspace
npm cache (`npm_config_cache=/workspace/.npm-cache`).
No live account, provider, browser, image generation or Web Run actions are run;
Windows/Bun and memory-pressure reset are not exercised in this Linux/Node check.

## Pi 1.6.1 compatibility (2026-11-25)

Update the three Pi development pins and their five Pi dependencies from 1.6.0
to **1.6.1**. Reviewed the [tagged release notes](https://github.com/earendil-works/pi/releases/tag/v1.6.1),
published manifests and bundled changelogs; verified SHA-512 integrity of all eight
new Pi artifacts. All five Howaboua releases still match npm latest and remain
unchanged. Both PR #45 patches are byte-identical; TS Notebook/Compact V2 defaults,
Notes inactivity and saved whitelists, explicit tool admission, lazy browser
startup and the TypeBox peer/dev arrangement are preserved.

Pi removes `getShowCacheMissNotices`/`setShowCacheMissNotices` in favor of
`getNotices`/`setNotice`. Neither repository integrations nor bundled Howaboua
source/dist use those removed accessors. Pi migrates legacy notice booleans to
four notice settings, retaining explicit new values. Disposable-file tests cover
true/false, one-key saves and reload, trusted-project precedence, untrusted
project exclusion, and preservation of tool/model selections and unrelated data.
No real user settings are read or migrated by the checks. Conversion and Notes
keep their separate settings/migration tests and need no integration override.

The upstream additions and fixes (dialog status kind, bash truncated-output
errors, MCP result helpers, provider retries/response events and rendering) require
no local API changes. No local or bundled Howaboua handler uses
`after_provider_response`. Root peer minima stay unchanged because our code does
not newly require the 1.6.1 APIs.

Required non-Pi dependency changes are Google GenAI **2.32.0 → 3.6.1** and Pi AI's
explicit AWS credential-provider-node **3.972.82** dependency. Other resolutions
stay fixed. Howaboua's exact schema **1.6.0** remains at the root; Pi AI/agent-core
resolve their required schema **1.6.1** in nested entries. Do not override the
companions' published schema pin just to deduplicate versions.

The new manifest-discovery regression loads the same `pi.extensions` directory
used by package installation through Pi's actual discovery/loader and checks all
11 extensions, unique tool registration and the custom diff renderer. Existing
entry-point tests execute bundled write/edit/apply_patch and render snapshots,
and compose companions in both load orders. VM and TS smoke checks exercise
real local runtime execution with disposable state and no provider requests.

Validation: clean `npm ci` with both strict patches, **121 tests**, TypeScript,
`npm ls --all`, actual VM and TS runtime smokes, Pi CLI `--version` (1.6.1), and
whitespace checks pass on Node 24.19.0 / Linux x64. No integration patch changes
were needed. Live provider requests, browser/voice hardware, interactive terminal
appearance, real-user settings/history migration, Bun, macOS, Windows and
standalone Pi remain untested. No deployment, publishing or live account actions.

## Conversion 5.1.0 and companions (2026-11-23)

Update conversion **5.0.2 → 5.1.0**, browser **0.0.14 → 0.0.15**, imagegen
**0.0.16 → 0.0.17**, and Web Run **0.0.12 → 0.0.13** together; the three
companions require conversion >=5.1.0. Notes stays **0.0.19** and all eight Pi
packages stay **1.6.0**. Verified SHA-512 integrity for all eight old/new published
artifacts. Their new gitHead is
[`c4f48525475f278d41dc311f2707926216bfa35b`](https://github.com/IgorWarzocha/howaboua-pi-stuff/tree/c4f48525475f278d41dc311f2707926216bfa35b/packages).
Reviewed each package's bundled changelog and artifact changes, rather than relying
on the umbrella release notes. Required resolutions change only Acorn, OpenAI,
WebSocket and companion-local Undici; the newly declared HTTPS proxy dependency
is already satisfied by the lockfile. Root peers and unrelated resolutions stay fixed.

This is an explicitly approved breaking migration. QuickJS becomes persistent VM
Code; legacy `js` selects `vm`. Legacy Deno `notebook` selects `ts`, with no import
or deletion of old Deno state/profiles. Preserve our Notebook preference using the
new **TS Notebook** enum and keep Compact V2. Voice-only follows Provider scope;
Extra-tools-only maps to Codex/configured providers, not all providers. Standalone
patch/image switches and the harness identifier option are retired. Tool details
unifies the old display axes, and heavy prompt overwrite becomes boolean.
Plain shell output defaults on upstream; saved false remains false. Deno journal
retention controls are removed, so replace that obsolete test with migration and
saved-file preservation coverage. See the current README for recovery guidance.

Rebase all 22 conversion patch targets against published dist files. Five existing
targets changed upstream; preserve custom fast/footer state, quota countdowns,
snapshot display, voice controls and shortcut labels. The only custom semantic
change is the default enum `notebook` → `ts`. The Notes patch is byte-identical,
retaining inactive fresh installs and saved whitelist/Off precedence. Lazy browser
startup and the user's TypeBox arrangement remain intact.

Companions now use compact guidance even without prompt-mode switching. Browser
clarifies local/SSH routing labels, imagegen clarifies credential/provider labels,
and Web Run adds activity-specific rendering. Conversion also adds session HTTP
fallback for pre-text WebSocket size failures, revised Code/Notebook guidance,
complete public-tool discovery, shell display improvements and updated helpers.
No provider, browser or voice account is exercised during validation.

Migration fixtures cover `js`, Deno `notebook`, normal, Code and TS preferences;
removed scopes/switches; trusted versus untrusted projects; unrelated user fields;
old saved files; and idempotent upgrades. Explicit host tool allowlists still make
the adapter inactive if required tools are unavailable. Existing real-loader and
admission regressions now exercise Code, TS and VM modes. VM smoke checks actual
cross-cell bindings/store, explicit/session reset, removed-tool handles, denied
admission and restricted host imports/code generation without changing isolation.
Run `npm run test:vm`; `npm run test:ts` also checks the new default's typed cells,
persistence and session separation using a disposable agent directory.

Validation: clean `npm ci` strictly applies both patches; **118 tests**,
`npm run typecheck`, `npm ls --all`, VM and TS smoke checks and whitespace
checks pass on Node **24.19.0**, Linux x64. No live accounts, provider requests,
browser sessions, voice hardware, real-user state recovery/cleanup, macOS,
Windows, Bun or standalone Pi were tested. VM smoke assertions check specific
restrictions, not a comprehensive sandbox security audit. TS smoke may fetch
upstream's pinned compiler/runtime into its disposable agent directory.

## Pi 1.6.0 and companions (2026-11-20)

Update all eight used Pi packages **1.5.2 → 1.6.0**, conversion **5.0.1 →
5.0.2**, browser **0.0.13 → 0.0.14**, Notes **0.0.18 → 0.0.19**, imagegen
**0.0.15 → 0.0.16**, and Web Run **0.0.11 → 0.0.12**. The four companion packages
require conversion >=5.0.2. Independently verified npm metadata and SHA-512
integrity of both old and new artifacts for all 13 discovered packages.
The companions identify
[`19ec6357fa3c4eb0126f8b0d4b6569de1a655ef9`](https://github.com/IgorWarzocha/howaboua-pi-stuff/tree/19ec6357fa3c4eb0126f8b0d4b6569de1a655ef9/packages)
as gitHead. Reviewed published artifact diffs and release-pinned changelogs,
including [Pi's release](https://github.com/earendil-works/pi/releases/tag/v1.6.0)
and [TUI contract](https://github.com/earendil-works/pi/blob/v1.6.0/packages/tui/CHANGELOG.md).

Pi's render output is now read-only and Container caches its array. Align the
styled user-message renderer's types and remove its mutable cast; it already
builds new framing arrays. A frozen-cache regression verifies repeated rendering
preserves Pi's output. The remaining renderers do not mutate borrowed arrays.
No new host API requires raising root peers. Keep the TypeBox peer/dev arrangement.
Required transitive changes are Pi's OpenAI 7.59.0, Google GenAI 2.32.0 and
Undici 8.12.4 (deduplicating companion copies); unrelated resolutions stay fixed.

Rebase all 22 conversion patch targets on shipped dist files. The added/removed
lines are identical to the previous patch; only context, offsets and blob IDs
change, including the dictation transcribing guard around upstream voice shutdown
changes. Rename the Notes patch without changing its contents. Preserve Compact
V2/Notebook defaults, snapshots, fast/footer state, quota countdowns, voice
controls, inactive Notes defaults, saved settings/migration and lazy browser startup.

QuickJS now resolves Pi's installed codemode 1.6.0 and quickjs-wasi 3.6.2 rather
than downloading codemode 1.5.2 and quickjs-wasi 3.6.3. Pass the installed Pi package
directory in the smoke check. Fresh globals, conversation-local JSON and session
reset still pass. Upstream supports this path under Node with an npm Pi install;
standalone/Bun runtime behavior is not verified here.

Accept upstream GPT-6.2 provider defaults, provider/request fixes, browser native
changelog notices, Notes role retention and lookup improvements, image reuse,
and voice-context continuity. Codex voice login remains the default; GPT Live API
voice is optional. Upstream voice context now follows the current model. Companion
compact mode changes guidance/Code usage while keeping descriptions and schemas
stable; update the regression to check that guidance switches and restores in
both load orders. Exercise role activation after a temporary reasoning boost
expires while retaining stale-session rejection.

Validation: clean `npm ci` with strict application of both patches, **114 tests**,
TypeScript, `npm ls --all`, QuickJS smoke and whitespace checks pass on Node
24.19.0. Existing tests include real extension loader composition, native/Code
bridges, patched voice controls, Notes lifecycle and UI rendering. No credentials
or live accounts are used. Live providers, image/search/browser sessions, voice
hardware and continuity, terminal image rendering, real-user history cleanup,
Bun, standalone Pi and macOS remain untested.

## Notes 0.0.18, imagegen 0.0.15 and Web Run 0.0.11 (2026-11-18)

Update only those three companions from 0.0.17, 0.0.14 and 0.0.10 respectively.
Published artifact SHA-512 values match npm metadata; all three identify
[`debd4aa3139a4fda993f9a5213cfa58eff6f21aa`](https://github.com/IgorWarzocha/howaboua-pi-stuff/tree/debd4aa3139a4fda993f9a5213cfa58eff6f21aa/packages)
as their gitHead. Reviewed artifact diffs and bundled changelogs. Conversion
5.0.1, browser 0.0.13, all eight Pi 1.5.2 packages and root peer ranges stay
unchanged. Web Run adds the existing Pi schema dependency and requires Undici
8.12.4; no unrelated resolutions change. Preserve the root TypeBox setup.

Rename the Notes patch for 0.0.18 without changing its contents: the same two
lines retain fresh-install inactivity (empty whitelist). Preserve the entire
conversion patch. Existing saved whitelists, explicit Off, legacy migration and
user state remain authoritative. Upstream fallback whitelists now use GPT-6.2
Astra/Sol and GPT-6 Luna; no existing whitelist is rewritten.

Accept upstream task-completion rollover as opt-in, default Off. `resume:false`
waits for successful settlement without aborting the final reply or triggering a
successor turn; abort/error cancels it. Default continuation and Pi eligibility
remain separate. Same-cell rollover accepts only a completed local note-write
ledger and receipt under the original exec scope. Imagegen's custom renderer
renders text only, leaving canonical image content for Pi. Web Run's native
schema retains open fields and enum/numeric validation.

Validation: clean `npm ci` with both strict patches, 113 tests, typecheck,
`npm ls --all`, and the QuickJS runtime smoke check pass on Node 24.19.0.
Set `npm_config_cache=/workspace/.npm-cache` in this cloud environment: the first
QuickJS bootstrap attempt failed because the default npm cache was unavailable;
it passed with the writable cache. Fixture tests cover settings, rollover
settlement/cancellation/eligibility/provenance, schema validation and renderer
ownership. They do not prove live provider behavior or terminal image rendering.
No credentials or live accounts are used; Bun, macOS, live image/search/voice
and real-user history cleanup remain untested.


## Conversion 5.0.1

Rebased all 22 patched files on the published artifact. Kept the package's
custom defaults, status events, quota countdowns, snapshot display and voice
controls. The footer continues to own the fast label, while the status bar
uses upstream's model-aware ultrafast cost-estimate check. The GPT-6.2 test
checks both entries in the Codex catalog and their Responses Lite eligibility
without network calls or account credentials.


The patch targets the shipped **dist JavaScript and declarations** of conversion
5.1.3, which its exports and our extension loader execute. Upstream `src/` is
not rebuilt at installation. Updating conversion requires reviewing and
regenerating this patch, not merely changing the version pin.

## Conversion 5.0.0 and Notes 0.0.17 (2026-11-13)

Update conversion **4.0.10 → 5.0.0** and Notes **0.0.16 → 0.0.17** together;
Notes requires conversion **>=5.0.0**. Independently verified metadata, artifact
SHA-512 and release-pinned changelogs for all 13 dynamically discovered packages.
Imagegen **0.0.14**, browser **0.0.13**, Web Run **0.0.10** and all eight Pi
packages **1.5.2** remain current. No root peer widening or new unused packages.

Primary release evidence:
[conversion](https://github.com/IgorWarzocha/howaboua-pi-stuff/blob/c3b422c60256907f5a4499cc44e4d055ac3cc28a/packages/pi-codex-conversion/CHANGELOG.md),
[Notes](https://github.com/IgorWarzocha/howaboua-pi-stuff/blob/c3b422c60256907f5a4499cc44e4d055ac3cc28a/packages/pi-notes-compaction/CHANGELOG.md).

The approved breaking migration replaces persistent JS Notebook with QuickJS Code
for existing `js` settings. Each call gets fresh globals; up to four cells can run
concurrently. Conversation-local JSON `store`/`load` is not disk persistence.
Existing saved checkpoint/profile files remain untouched but are not loaded.
Do not recreate the removed persistence. Ordinary Notebook/TS mode and explicit
user settings remain available. The QuickJS host requires Node; it resolves exact
Pi codemode **1.5.2** and **quickjs-wasi 3.6.3** on demand.

Rebase the quota patch's context to upstream's QuickJS Code label. All 22 conversion
patch targets retain existing custom behavior; the Notes settings patch is unchanged.
Snapshots still accompany successful patches even though visible acknowledgements
are now `OK`. Keep Compact V2/Notebook defaults, fast/footer state, voice controls,
quota countdowns, legacy migration, inactive Notes defaults, lazy browser startup,
TypeBox peer/dev setup and removed bundled skills.

Notes gains Linux cleanup of retired physical session records after the owning Pi
process exits when that session's pruning policy is enabled. New sessions remain
Off; reload does not schedule cleanup. Notes also improves lookup recovery warnings,
reduces guidance verbosity and opens settings on Enabled. No real user history is
modified by validation. Regression coverage checks Off/reload cleanup gating and
the new session-admission fixture API, plus exact patch acknowledgements/snapshots.

Run `npm run test:quickjs` for the explicit runtime smoke check. It may download
upstream's pinned runtime into a disposable agent directory and checks fresh globals,
conversation-local JSON and session reset. Standard tests do not require that download.
Final validation passed: clean installation, strict patch replay, **100 tests**,
typecheck, pinned QuickJS runtime smoke check and dependency/whitespace checks. Bun, macOS and live account/provider,
voice hardware and real post-exit history cleanup remain unrun.

## Conversion 4.0.10, imagegen 0.0.14 and Notes 0.0.16 (2026-11-11)

Fresh discovery across manifests, lockfile, loaders/imports, extensions, patches
and tracking docs found 13 used packages. Independently verified npm metadata,
published artifact SHA-512 integrity and release-pinned changelogs for all 13.
Upgrade conversion **4.0.9 → 4.0.10**, imagegen **0.0.13 → 0.0.14**, and Notes
**0.0.15 → 0.0.16** together: both companions now require conversion **>=4.0.10**.
Browser **0.0.13**, Web Run **0.0.10**, and all eight Pi packages **1.5.2** are
current. No root peer changes or unused companion additions. Keep TypeBox for
the remaining consumers and the user's peer/dev arrangement.

Published-source changelogs at `096dbfca6af374ba23f6a5fe97e7c28566561a6c`:
[conversion](https://github.com/IgorWarzocha/howaboua-pi-stuff/blob/096dbfca6af374ba23f6a5fe97e7c28566561a6c/packages/pi-codex-conversion/CHANGELOG.md),
[imagegen](https://github.com/IgorWarzocha/howaboua-pi-stuff/blob/096dbfca6af374ba23f6a5fe97e7c28566561a6c/packages/pi-codex-imagegen/CHANGELOG.md),
[Notes](https://github.com/IgorWarzocha/howaboua-pi-stuff/blob/096dbfca6af374ba23f6a5fe97e7c28566561a6c/packages/pi-notes-compaction/CHANGELOG.md).

Conversion's native schema migration changes two patched files. Rebase the
snapshot import against its new schema imports; all custom patch behavior stays
intact, including Compact V2/Notebook defaults, snapshots, fast state/footer,
quota countdowns, voice controls and MCP admission. The lockfile includes required
upstream schema/runtime, OpenAI, Undici, WebSocket and parser dependencies.

Notes moves implementation files into `src/notes/` and makes `readSettings`
private. Move the two-line inactive-default patch to the new settings path and
test the public `loadNotesSettings` API instead of re-exporting internals. Cover
global migration, trusted-project precedence, explicit Off and existing settings.
New startup coverage verifies inactive sessions defer runtime/storage creation
and Off preserves saved data. Update moved test imports and expected compact
result/error contracts; add typed alias/conflict regressions.

Accept upstream behavior changes without new overrides: mixed `content()` output,
idle background-shell completion wakeups, restored shell inventory after compaction,
leaner patch/Notes success results, minute-precision displayed dates and revised
context-recovery guidance. Notes Off does not delete saved data or retirements;
existing repository inactivity and explicit user settings remain unchanged. Notes
now requires Node **>=22.19**, already required by Pi. No account migration is run.

Validation passed: clean install, strict replay of both patches, **99 tests**,
typecheck, dependency-tree and rename-aware whitespace checks on Node 24.19.0. Bun and live account/provider,
browser, voice hardware and macOS checks remain unrun in this Linux environment.

## Pi 1.5.2 (2026-11-10)

Update all eight used Pi packages from **1.5.0 to 1.5.2**: AI, coding-agent,
TUI, agent-core, codemode, MCP, schema and telemetry. Independently checked all
13 discovered packages against npm metadata and verified published artifact
SHA-512 integrity. Conversion **4.0.9**, browser/imagegen **0.0.13**, Web Run
**0.0.10**, and Notes **0.0.15** remain current. Both custom patches apply
unchanged. Keep existing peer ranges and the user's TypeBox peer/dev setup.
The lockfile also follows coding-agent's upstream Mermaid dependency replacement.

Release assessment: [coding-agent](https://github.com/earendil-works/pi/blob/v1.5.2/packages/coding-agent/CHANGELOG.md),
[AI](https://github.com/earendil-works/pi/blob/v1.5.2/packages/ai/CHANGELOG.md),
[schema](https://github.com/earendil-works/pi/blob/v1.5.2/packages/schema/CHANGELOG.md),
[TUI](https://github.com/earendil-works/pi/blob/v1.5.2/packages/tui/CHANGELOG.md),
[release](https://github.com/earendil-works/pi/releases/tag/v1.5.2).

- Accept upstream's new **idle** cache-warming default (previously streaming),
  as requested. Eligible sessions can make billed refreshes for up to 30 minutes
  after a run. No user configuration is written; explicit `off`, `streaming`
  or `idle` settings remain effective. Regression coverage checks those modes.
- Upstream enables Anthropic message threads for its official endpoint, with
  full-request fallback. Live provider behavior requires account-backed testing.
- The two labeled breaking changes have no tracked consumers here:
  `GrepOperations.readFile` is no longer used for context, and OpenAI-compatible
  requests omit empty tools arrays. Custom proxies that need the old latter
  behavior can set `compat.requiresToolsWithToolHistory`; no models settings
  are changed by this package.
- Schema validation now rejects non-finite numeric arguments; a regression checks
  this through Pi's actual tool validator and retains finite-string coercion.
  Existing loader, rendering, voice, snapshots, compaction, defaults, migration,
  and browser startup regressions cover the preserved integrations.

Validation: clean npm installation with strict replay of both patches, full test
suite, TypeScript check, dependency-tree check, and whitespace check. Bun and live
provider/browser/voice hardware sessions are not available in this environment.

## Notes 0.0.15 (2026-11-07)

Update only **pi-notes-compaction 0.0.14 → 0.0.15**. Fresh discovery verified
all 13 used packages and published artifact integrity. Conversion **4.0.9**,
imagegen/browser **0.0.13**, Web Run **0.0.10**, and all eight Pi packages
**1.5.0** remain current. Notes now requires conversion **>=4.0.9**, already
satisfied. No root peer changes, new dependencies or unrelated lockfile updates.

[Release-pinned changelog](https://github.com/IgorWarzocha/howaboua-pi-stuff/blob/56275de34e9094cc5124f4a185a71b46b25a7f17/packages/pi-notes-compaction/CHANGELOG.md).

Upstream reads locally saved family checkpoints after workers close without
requiring a live parent. The saved-session reader retains an initial byte/leaf
snapshot during concurrent appends and verifies that the existing prefix did not
change. Notes/history lookups avoid retaining large irrelevant messages and results.
Existing shared-note paths and default inactivity remain unchanged; no new settings
or account migration is needed. The 0.0.14 checkpoint refresh caveat still applies
when upgrading older checkpoints.

The patched settings.ts is byte-identical between artifacts. Rename its patch
without changing any bytes. Preserve the conversion patch, Notes migration and
existing-settings precedence, the user's TypeBox peer/dev setup, lazy browser loader
and removed bundled skills. New disposable-file regressions cover closed-worker
local lookup, wrong-family rejection, concurrent append snapshots in Notes/history,
changed-prefix rejection, and remote-relative lookup/fallback behavior.

Validation: clean `npm ci`, strict replay of both patches, **95 tests**,
typecheck, `npm ls --all` and diff checks passed on Node 24.19.0. No failures.
No real saved sessions,
credentials, user settings or remote services are changed. Bun is unavailable;
live provider/remote-machine recovery, account migration, actual pruning/history
workers, voice/browser/LAN hardware and macOS interaction remain unrun.

## Conversion 4.0.9, imagegen 0.0.13 and Notes 0.0.14 (2026-11-06)

Fresh discovery and registry/artifact verification covered all 13 used packages.
Upgrade conversion **4.0.7 → 4.0.9**, imagegen **0.0.12 → 0.0.13**, Notes
**0.0.13 → 0.0.14**. Browser **0.0.13**, Web Run **0.0.10**, and all eight Pi
packages **1.5.0** remain current. Raise only root AI/coding-agent minima to
**>=1.5.0**, matching conversion's actual requirements. Keep the user's TypeBox
peer plus pinned dev dependency, TUI peer range, and removed bundled skills.
No new or unrelated dependencies; only these three resolutions/peer metadata change.

Sources: [conversion](https://github.com/IgorWarzocha/howaboua-pi-stuff/blob/5ede06bdc32da2b513f0709966af1f32908f243c/packages/pi-codex-conversion/CHANGELOG.md),
[imagegen](https://github.com/IgorWarzocha/howaboua-pi-stuff/blob/d68e7e0e741c169808e755385c9ee33aca522bdf/packages/pi-codex-imagegen/CHANGELOG.md),
[Notes](https://github.com/IgorWarzocha/howaboua-pi-stuff/blob/115e930bffd294f44b7468341aa774acfab69984/packages/pi-notes-compaction/CHANGELOG.md).

Upstream supplies all three Pi 1.5 TypeBox-import fixes, so remove those obsolete
patch targets. Rebase the remaining 22 conversion targets with identical custom
added/removed lines: defaults, compaction, snapshots, fast/footer state, quota
countdowns and voice controls stay intact across upstream lifecycle changes.
Notes settings.ts and its inactive-default patch remain byte-identical. Preserve
legacy migration, existing-settings precedence, and the lazy browser entry.

Conversion preserves declared structured results and native argument preparation
exactly once. New Notes tests cover completed truncated nested saves, pending/failed
outcome rejection, same-group rollover readiness and structured results without
JSON parsing. Older checkpoints may need a new save. Agent references derive from
Pi session IDs while retaining shared-note paths; default inactivity is unchanged.
Imagegen retains Codex access by default, with explicit API preferences under
`/imagegen`; a disposable-config regression verifies persistence and invalid-input
rejection. No API calls or user configuration changes are made.

Custom voice-helper overrides require rebuilding; bundled helpers update normally.
Upstream fixes voice task duplication, playback and recovery, uses native Pi
changelog notices, and removes unsupported Codex reasoning-off options for Terra,
Sol and Luna. The existing custom voice-control regressions remain applicable.

Validation: clean `npm ci`, strict replay of both patches, **91 tests**, typecheck,
`npm ls --all` and diff checks passed on Node 24.19.0. Initial old-patch
application encountered superseded TypeBox hunks; these were removed. The new
checkpoint fixtures initially lacked session parent links; completing those
fixtures resolved their failures without changing upstream behavior. No final
check failures remain. Bun is unavailable; live provider,
image generation, voice/audio/LAN/browser hardware, custom helper rebuilds, actual
pruning/history workers, real account migration and macOS checks remain unrun.

## Pi 1.5.0 (2026-11-02)

Upgrade all seven used Pi packages **1.4.0 → 1.5.0**. Fresh discovery verified
all 12 existing ecosystem packages and the newly required **pi-schema 1.5.0**
artifact. Conversion **4.0.7**, browser **0.0.13**, Web Run **0.0.10**, Notes
**0.0.13** and imagegen **0.0.12** stay pinned. All artifact integrity checks pass.

[Pi AI breaking changes](https://github.com/earendil-works/pi/blob/v1.5.0/packages/ai/CHANGELOG.md),
[agent schema migration](https://github.com/earendil-works/pi/blob/v1.5.0/packages/agent/CHANGELOG.md),
[coding-agent changes](https://github.com/earendil-works/pi/blob/v1.5.0/packages/coding-agent/CHANGELOG.md),
and [schema release](https://github.com/earendil-works/pi/blob/v1.5.0/packages/schema/CHANGELOG.md).

Pi AI no longer exports TypeBox. Extend the conversion dist patch to import
`Type` from `typebox` in auto-reasoning, and `Type`/`Static`/`TSchema` directly
in its declarations. Declare the already-used **typebox 1.3.27** at the root
instead of relying on Pi AI's removed dependency. Keep TypeBox tool schemas;
Pi 1.5 accepts JSON Schema and applies pi-schema validation/coercion to both
TypeBox and plain objects. Regressions cover uniform coercion, invalid/missing
arguments, auto-reasoning levels and voice validation/cancellation. Conversion's
grammar streaming helper is local, so Pi's changed helper signature needs no rebase.

Diff entry key hints now use the host's injected formatter, with the old import
as a fallback for earlier supported Pi hosts. Test clicks and invalidation with
custom bindings. Existing root peer minima stay unchanged; no new API is required
without a fallback. The required lockfile updates include pi-schema, Pi's
minimatch 11.0.3 dependency and its glob helper, and deduplication onto required
undici 8.12.3. No unrelated packages are refreshed.

Preserve both existing patches, custom controls and defaults, Notes inactivity
and legacy migration, lazy browser loading, and removal of bundled skills.
No provider credentials, user settings or stored sessions are touched.

Validation: clean `npm ci`, strict replay of both patches, **86 tests**,
typecheck, `npm ls --all` and diff checks passed on Node 24.19.0. No final
check failures remain. Live provider,
audio/LAN/browser hardware, real account migration and macOS checks remain unrun;
Bun is unavailable. Runtime smoke checks use Pi's actual loader and disposable storage.

## Conversion 4.0.7 and companions (2026-10-31)

Fresh registry/artifact discovery verified all 12 used packages. Upgrade conversion
**4.0.5 → 4.0.7**, browser **0.0.11 → 0.0.13**, web-run **0.0.9 → 0.0.10**,
and Notes **0.0.10 → 0.0.13** (extending PR #35's 0.0.11 work). Imagegen remains
**0.0.12**, all seven Pi packages **1.4.0**. All latest artifact integrity checks
passed. Conversion now depends on the already-used browser ^0.0.13; browser
requires conversion >=4.0.7, Web Run and Notes >=4.0.6. No new package or peer
range expansion, and no unrelated lockfile refresh.

Sources: [conversion/browser](https://github.com/IgorWarzocha/howaboua-pi-stuff/tree/e4aa5bb43c560b722829a5123b3f2e05d3d9a19d/packages),
[Web Run](https://github.com/IgorWarzocha/howaboua-pi-stuff/blob/d84cb25d192eeb142f14511d60387a22a9416958/packages/pi-codex-web-run/CHANGELOG.md),
[Notes](https://github.com/IgorWarzocha/howaboua-pi-stuff/blob/ef254bc23bb3417f02c6b26bf3a2f0455e3e3835/packages/pi-notes-compaction/CHANGELOG.md).

Rebase the same 22-file conversion patch, preserving every custom added/removed
line. Its fast-command hunk needed relocation around the new LAN voice commands.
Keep Notebook/Compact V2 defaults, compaction, snapshots, fast/footer state, quota
countdowns and paired voice controls. Upstream adds Realtime model/provider choices,
voice tasks, LAN recovery, Web Run service discovery, deferred-tool discovery and
structured Code/Notebook arguments. Codex Live remains the default.

The browser wrapper resolves the package's compiled `dist/extension.js` directly,
matching upstream's lazy TypeScript extension entry. Importing the package root
also eagerly exports browser tool code. Cold-start regressions prove both normal
and voice-only startup with conversion installed, and that voice-only startup
never loads browser tool/registration modules. The full companion loader test
checks both orders and discovers the Web Run voice-search service without traffic.

Rebase Notes' unchanged inactive-default override. Retain 0.0.11's SQLite/menu
regressions and legacy migration. Notes 0.0.13 introduces agent-operated model
roles via `model-roles.json` and `new_context({role})`; `/roles` is read-only and
legacy `enabled` is ignored. Tests verify inactive/empty-whitelist rejection,
stale-session rejection and configured model/reasoning activation. No user
configuration, account data or pruning operation is changed. Bundled skills stay removed.

Validation: clean `npm ci` with strict replay of both patches, **82 tests**,
typecheck, `npm ls --all` and diff checks passed on Node 24.19.0. The initial
old-patch replay failed at the fast command; rebasing fixed it. Two old test
assumptions (browser input helper location and deferred-tool discovery) were
updated to the new contracts. Bun is unavailable. Bun/standalone Pi, actual pruning/ranked-history
workers, live providers, voice/audio/LAN/browser hardware, account recovery and
macOS interaction remain unrun. Tests use disposable storage and mocked provider access.

## Notes 0.0.11 (2026-10-28)

Upgrade the used **pi-notes-compaction 0.0.10 → 0.0.11**. Fresh discovery and
artifact/changelog verification covered all 12 used ecosystem packages. Conversion
**4.0.5**, browser **0.0.11**, imagegen **0.0.12**, web-run **0.0.9** and all seven
Pi packages **1.4.0** remain current. No peer or transitive dependency changes.

[Release-pinned changelog](https://github.com/IgorWarzocha/howaboua-pi-stuff/blob/c8afcba310fc75e91acfd5340b709710a87f4333/packages/pi-notes-compaction/CHANGELOG.md).

Upstream selects `bun:sqlite` in Bun/standalone Pi builds instead of loading the
Node native addon. Node continues using better-sqlite3; database schema version 1
and existing notes/history indexes remain compatible. The pruning submenu now owns
its preview, confirmation and progress states so its frame remains visible.

The patched `src/settings.ts` is byte-identical between releases. Rename the patch
for 0.0.11 without changing its contents: fresh installs stay inactive, existing
Notes settings win, and explicit legacy continuity still migrates. Conversion's
custom patch and PR #33's skill removal remain unchanged. No user database or
pruning operation was touched.

Validation: clean `npm ci` with both strict patches, **79 tests**, typecheck,
`npm ls --all` and diff checks. Three new regressions exercise Node database
reopening (notes, missing rows and pruning policy) and framed submenu preview,
confirmation/cancellation, progress and busy-state closing. The initial UI fixture
needed Pi's theme initialized; no product fix was needed. Bun is not installed,
so the Bun/standalone runtime branch is unrun. Actual history pruning, ranked-search
worker execution, account migration and live terminal/platform checks remain unrun.

## Conversion 4.0.5 and Notes migration (2026-10-27)

Fresh discovery on main found four Howaboua packages and seven Pi packages. All
11 latest artifacts passed integrity verification; Pi stays at **1.4.0**. Upgrade
conversion **4.0.4 → 4.0.5**, browser **0.0.10 → 0.0.11**, imagegen **0.0.11 → 0.0.12**,
and web-run **0.0.8 → 0.0.9** together: all companions now require conversion
**>=4.0.5**. Root Pi peer ranges are unchanged. Preserve PR #33's removal of skills.

[Release-pinned upstream sources and changelogs](https://github.com/IgorWarzocha/howaboua-pi-stuff/tree/d67cb69b22decc4ea024236ba59dc4ddae9a2334/packages).

Conversion removes built-in Notes/history, rollover controls and legacy Remote
mode. Add **pi-notes-compaction 0.0.10** with a local loader to preserve the formerly
bundled optional continuity feature. This is a replacement for used functionality,
not an unrelated ecosystem addition. Its settings patch changes only the fallback
for fresh configurations to an empty whitelist: ordinary installs retain Compact V2.
Explicit legacy Notes continuity imports through upstream's global/trusted-folder
migration; existing Notes settings always win. The old PCC file stays untouched.
Use `/notes` for activation and migrated controls. Upstream supplies read-only
remote-note retrieval and saved Tree recovery; encrypted Remote execution is retired.
No user data pruning, configuration rewriting or runtime downloads were performed.

Rebase the conversion dist patch across the new voice-controller modules, retaining
Notebook/Compact V2 defaults, snapshots, fast/ultrafast footer state, quota countdowns,
dynamic-tool readiness and paired voice controls. Compaction coordination now uses
upstream's memoized preparation hooks; retired context-sharing APIs belong to Notes,
while parent/cache affinity belongs to `agent-relationship`. Browser nested calls
return objects through Pi's nested executor, which owns admission and cancellation.
New TS/JS Notebook modes remain opt-in; the existing Notebook default is unchanged.

Required transitive updates include OpenAI **7.45.0**, undici **8.12.3**, acorn
**8.19.0**, and Notes' native better-sqlite3 **13.0.3** / node-addon-api **8.9.2**.
No unrelated lockfile resolutions were refreshed.

Validation: clean installation and strict replay of both patches, **76 tests**,
typecheck, dependency-tree validation and diff checks. Tests cover Notes migration,
existing-settings precedence, native database access, both companion load orders,
compaction preparation ordering/memoization, browser structured output and admission,
and existing custom behavior. Tests for removed internal history/router APIs were
replaced with the new ownership contracts. Initial failures exposed obsolete test
fixtures and patch locations; those were updated rather than restoring retired APIs.
The native rebuild initially needed a writable node-gyp cache in this cloud executor.
Live provider traffic, account/Remote-history recovery, actual persisted-session
migration, new runtime downloads/execution, browser capture, audio/LAN and macOS
interaction remain unrun. See the PR for exact-head CI availability.

## Pi 1.4.0 and conversion 4.0.4 (2026-10-22)

Fresh discovery from default-branch manifests, lockfile, runtime imports/loaders,
extensions, patches and tracking docs found the same 11 used packages. Verified
registry metadata, upstream identities, release changelogs and SHA-512 integrity
for every latest artifact. Update all seven Pi packages **1.3.0 → 1.4.0**, conversion
**4.0.2 → 4.0.4**, and browser **0.0.9 → 0.0.10**. Imagegen **0.0.11** and web-run
**0.0.8** remain current. No unused ecosystem package is added. The only new
transitive package is Pi TUI's required `marked-cjk-friendly` **0.1.2**.

Sources: [Pi 1.4.0 changelogs](https://github.com/earendil-works/pi/tree/v1.4.0/packages),
[conversion 4.0.3–4.0.4 changelog](https://github.com/IgorWarzocha/howaboua-pi-stuff/blob/753e79b91bdeff23596f7bfb926cb1cffaafa344/packages/pi-codex-conversion/CHANGELOG.md),
[browser 0.0.10 changelog](https://github.com/IgorWarzocha/howaboua-pi-stuff/blob/af4590da9ee93796d3f93b32e90a504409842bd6/packages/pi-browser/CHANGELOG.md).

Conversion 4.0.4 migrates `resolveTranscriptTools()` to Pi 1.4's string support
modes and uses `foldedSystemMessages` instead of `anchorsAdditions`. After a tool
removal or redefinition, later additions remain in-place without rewriting the
request's top-level tools. Raise only AI and coding-agent peer minima to **>=1.4.0**,
matching conversion; TUI's peer minimum stays **>=1.0.0**. Browser's optional
conversion minimum **>=4.0.3** is satisfied. No local consumers of removed
`getPiUserAgent` or `telemetryContext` APIs were found.

Replayed and regenerated the same 18-file dist patch. Fifteen upstream targets
are unchanged, one changes only idle-rollover presets, and two are local additions.
Preserve Notebook/Compact V2 defaults, snapshots, compaction vetoes, fast/ultrafast
footer state, quota countdowns, conservative MCP readiness and voice controls.
Upstream nested-call cancellation/accounting, auxiliary-session cleanup, denser
browser help and idle presets remain intact. Official Code runtime and retention
behavior documented below still apply.

Validation: clean `npm ci` with strict patch replay, **78 tests**, typecheck,
`npm ls --all`, and `git diff --check` pass. Six new request-serialization cases
cover removal/redefinition followed by deferred loads, with additional-tools,
tool-search and ordinary modes. Existing companion load-order and custom behavior
regressions pass. Live provider calls, runtime download/execution, persisted-session
migration, MCP connection timing, browser capture, audio/LAN and macOS UI remain
unrun. Remote CI availability is checked on the pushed commit.

## Conversion 4.0.2 and companions (2026-10-19)

Updates the existing PR from conversion **4.0.1 → 4.0.2**, browser **0.0.8 → 0.0.9**,
imagegen **0.0.10 → 0.0.11**, and web-run **0.0.7 → 0.0.8**. Fresh discovery covered
both main and PR manifests, complete lockfiles, imports/loaders, extensions, patches
and tracking documents; all 11 latest ecosystem tarballs passed SHA-512 verification.
All seven Pi packages remain **1.3.0**. The three companions declare optional
conversion peers **>=4.0.2**, satisfied together here. Root peer ranges are unchanged.
Imagegen/web-run now require undici **8.12.2**; retain the other existing transitive
resolutions, including certificate libraries npm otherwise refreshed unnecessarily.

Reviewed the [release-pinned package changelogs](https://github.com/IgorWarzocha/howaboua-pi-stuff/tree/37406c5b663252cba486c9032c8cd128ce13ec0a/packages).
Three existing patch targets changed (configuration defaults, Code tools and
settings commands), 13 were unchanged and two remain local additions. Regenerated
the same 18-file patch, preserving Notebook/Compact V2, snapshots, compaction vetoes,
fast/ultrafast/footer, quota countdowns, conservative MCP readiness and voice controls.
PCC GPT prompt mode remains opt-in; ordinary prompt settings retain their meaning.
New companion guidance and unified help discovery remain upstream-owned.

**Current runtime and retention behavior:** Code mode always uses the pinned official
runtime, and downloads honor proxy environment settings. `tools.customRustBinariesDir`
no longer overrides Code mode; other native helper overrides are unchanged. This
supersedes the local Code build guidance in the historical 4.0.1 entry below.
Notebook journals default to expiry after seven days without updates. `/codex`
offers **On** (no age expiry, ordinary size limits remain), **Keep for 1 week**, or
**Off & remove** (stop recording and remove journals). Saved variables and conversations
are separate. Session-checkpoint cleanup is independently opt-in at one month or one
week; the default remains **Never**. No user data cleanup was run by this maintenance.

For existing pre-4.x sessions, install the updated package first, run `/reload` in
the still-running session, complete one turn, and only then restart Pi. The reasoning
and upstream source for this sequence are recorded in the 4.0.1 assessment below;
the reload must load the newly installed version, not the old package.

Validation: clean `npm ci` with strict patch replay, all **72 tests**, typecheck,
`npm ls --all`, and `git diff --check` pass. New tests exercise compact/ordinary
companion guidance in both load orders without changing schemas, browser's on-demand
help, journal expiry with a recent sidecar, indefinite/off policies, and default
checkpoint retention using disposable fixtures. The first new prompt test assumed
browser changed its description; inspection showed it changes help output instead,
and the test now exercises that actual contract. Existing 70 tests stayed green.
Live provider calls, official runtime download/execution and proxy behavior, actual
persisted-session migration, MCP connection timing, browser capture, audio/LAN hardware
and macOS interaction remain unrun. Remote checks are inspected on the pushed head.

## Conversion 4.0.1 compatibility (2026-10-16)

Updated conversion **3.0.52 → 4.0.1** after rediscovering packages from tracked
manifests, the complete lockfile, imports, loaders, patches and documentation.
Independently verified published metadata and SHA-512 integrity for all 11 used
ecosystem tarballs. All seven Pi packages stay at **1.3.0**, browser at **0.0.8**,
imagegen at **0.0.10**, and web-run at **0.0.7**. No unused package is added.
Raise only AI and coding-agent peer minima to **>=1.3.0**, matching conversion's
published requirements; TUI stays **>=1.0.0**. Required transitive changes are
openai **7.34.0** and conversion's undici **8.12.2**; other resolutions are unchanged.

The [release-pinned changelog](https://github.com/IgorWarzocha/howaboua-pi-stuff/blob/187a70d621ccc99b119166e55fcd568e5b4f605e/packages/pi-codex-conversion/CHANGELOG.md)
introduces Pi-native custom-turn preparation, new-window request policy, native
deferred-tool admission, sequential Code/Notebook execution and fixes for resume,
no-argument calls, cancellation, exit and late command output. Removed prepared-idle
kickoff APIs are not used by local extensions. Upstream voice setup now admits a
custom turn and uses `sendMessage(..., { triggerTurn: true })`; preserve that path.

Five existing patch targets changed upstream, 12 were identical, and two were
local additions. Regenerated **18 patched files**, dropping the custom-message
handoff guard because upstream now checks `messageType === "user"` on the required
Pi 1.3 event contract. Tests verify custom starts still prepare the session/turn
without interrupting a handoff, and user starts still validate it.
Keep conservative `reachesTools: () => "all"` on exec and wait: upstream's token
matching handles literal tool names but is not equivalent for computed names or
further calls from resumed cells. This preserves readiness without changing tool
admission. Retain upstream sequential execution and active integration tool
admission for resume, while its loadout bridge hides provider-facing declarations.
Notebook/Compact V2 defaults, snapshots, compaction vetoes, fast/ultrafast/footer
state, quota countdowns and voice controls remain intact.

**Existing-session migration:** first install this updated package (conversion
4.0.1), then run `/reload` in the existing Pi session, complete one turn, and only
then restart Pi. Do not run the migration reload before installing the update.
Pi 1.3 `AgentSession.reload()` rebuilds with `includeAllExtensionTools: true`;
conversion's `reconcileExtensionToolProjection()` now keeps those integration tools
active, and the next run records tool declarations while hiding them only in the
provider projection. Merely installing the package does not update the running
session or persist its corrected loadout. This sequence follows the packaged
4.0.1 changelog and the shipped implementations; live persisted-session migration
has not been exercised here. Local Code runtime builds must explicitly set
`tools.customRustBinariesDir`; upstream downloads Codex 0.163 otherwise.

Validation: clean `npm ci` with strict patch replay, all **70 tests**, typecheck,
`npm ls --all`, and `git diff --check` pass. Initial failures exposed outdated
fixtures for loadout metadata, custom-turn activation and prewarm suspension;
these were updated to the published contracts without weakening compaction vetoes.
New coverage checks no-argument/null normalization and deferred admission; extended
loader coverage checks persisted tool eligibility, computed-name readiness and
sequential execution. Live provider calls, Rust runtime download/execution and
cancellation, actual persisted-session migration, MCP connection timing, browser,
audio/LAN hardware and macOS interaction remain unrun. No workflow files are
configured; remote checks are inspected on the final pushed commit.

## Pi 1.3.0 compatibility (2026-10-15)

Refreshed discovery across manifests, all 252 lockfile entries, loaders, imports,
extensions, patches and tracking documents. Independently verified registry
metadata and SHA-512 integrity for all 11 used ecosystem package tarballs.
The seven Pi packages (`pi-agent-core`, `pi-ai`, `pi-codemode`, `pi-coding-agent`,
`pi-mcp`, `pi-telemetry`, `pi-tui`) advance **1.2.0 → 1.3.0**. Conversion **3.0.52**,
browser **0.0.8**, imagegen **0.0.10** and web-run **0.0.7** remain latest.
No package is added or removed. Pi's internal dependency edges now use exact
release versions upstream; the lockfile changes only these seven packages and
root development pins. Existing peer ranges and the Node host floor remain unchanged.
The active-voice event channel is not an additional package.

Reviewed the [tagged release changelogs](https://github.com/earendil-works/pi/tree/v1.3.0/packages).
Pi removes experimental assistant-frame APIs and changes worker-backed codemode
results/close to settle before actual worker exit. Neither local extensions nor
bundled companions reference those removed APIs or directly manage Pi codemode
workers, so no local adaptation is needed. Upstream now restores active tools on
resume, rejects malformed final tool arguments, fixes Sol's context window to
500k, preserves GPT-6 API-key thinking-change caches, and fixes overlay ownership.
Kimi Coding base-URL overrides now need `/v1`; this repository configures none.
No provider/account configuration is changed.

The conversion artifact and its 19-file patch are unchanged. Notebook/Compact V2
defaults, compaction vetoes, snapshots, fast/ultrafast/footer state, quota countdowns,
voice controls, and Pi 1.2 event/MCP compatibility remain covered by existing tests.
Clean `npm ci` with strict patch replay, all **68 tests**, `npm run typecheck`,
`npm ls --all`, and `git diff --check` pass on Pi 1.3.0.
Live provider requests, persisted real-session resume, Bun worker termination,
MCP connection timing, browser/audio/LAN hardware and macOS terminal interaction
remain unrun. Older supported Pi versions were not rerun. No workflow files are
configured in this repository; remote checks are verified on the pushed commit.

## October 13 maintenance (2026-10-13)

Updated conversion **3.0.50 → 3.0.52** and the Pi development/test baseline
**1.1.0 → 1.2.0**. Rediscovered used packages from tracked manifests, lockfiles,
imports, loaders, patches and documentation. Independently fetched registry
metadata and verified the SHA-512 integrity of all 12 baseline ecosystem packages'
latest tarballs; reviewed packaged companion changelogs and the
[tagged Pi 1.2.0 changelogs](https://github.com/earendil-works/pi/tree/v1.2.0/packages).
Browser **0.0.8**, imagegen **0.0.10** and web-run **0.0.7** remain current.
The seven remaining Pi packages (`pi-agent-core`, `pi-ai`, `pi-codemode`,
`pi-coding-agent`, `pi-mcp`, `pi-telemetry`, `pi-tui`) resolve to **1.2.0**.
Pi no longer depends on `chord`, so it and its unused esbuild tree are removed.
Conversion now requires undici 8.11.2, openai 7.32.0 and higher smol-toml,
web-tree-sitter and ws minima; only their required resolutions change.
Peer ranges stay unchanged, including coding-agent **>=1.1.0**. The active-voice
channel is not a package, and no unused ecosystem companion is added.

[Conversion 3.0.51–52](https://github.com/IgorWarzocha/howaboua-pi-stuff/blob/76f2077127752693af97098b9391f1372a557c98/packages/pi-codex-conversion/CHANGELOG.md) introduces context presets (272k/500k/872k, custom/reset),
corrects Sol's default to 500k, and adds configurable idle rollover, keepalive
intervals and task-boundary reminders. Existing enabled rollover/keepalive
settings retain their intervals. Rebased the shipped dist patch, preserving
Notebook/Compact V2 defaults, snapshots, compaction vetoes, fast/ultrafast/footer
state, quota countdowns and voice ownership/controls. Use upstream's newly
exported `resolveCodexModelFamily` instead of patching a private resolver export.

Pi 1.2 custom-message starts have no user prompt: skip only tree-handoff prompt
validation for these events while retaining the rest of lifecycle preparation.
Declare `reachesTools: () => "all"` for dynamic exec/wait cells so Pi's MCP
readiness hook can wait for connecting servers; this does not change tool
admission. The existing bridge already preserves Pi's newly widened structured
MCP results, including arrays and null. Both theme schema URLs now use pi.dev.

Validation: clean `npm ci` with strict replay of all **19 patched files**, all
**68 tests**, `npm run typecheck`, `npm ls --all` and `git diff --check` pass.
New regressions cover custom/ordinary/legacy turn starts, registered exec/wait
reachability, structured MCP values, real startup theme validation and fake-cursor
rendering on both terminal hosts. Existing integration regressions remain green.
Live MCP connection timing, authenticated provider requests, actual external
Notes Compaction, encrypted remote history, browser/audio/LAN hardware and macOS
terminal interaction remain unrun. The retained peer minimum is not a claim that
the full suite was rerun on every older Pi version. Remote checks are inspected
on the final pushed commit; this repository currently has no workflow files.

## October 11 follow-up (2026-10-11)

Updated the existing maintenance branch from conversion **3.0.49 → 3.0.50**.
Repeated discovery across tracked manifests, lockfiles, imports, loaders, patches
and documentation, and independently verified all 12 latest published ecosystem
tarballs against their registry SHA-512 integrity. Browser **0.0.8**, imagegen
**0.0.10**, web-run **0.0.7**, and all eight Pi packages at **1.1.0** remain current.
Published dependency and peer requirements are unchanged; in particular browser's
optional conversion peer remains **>=3.0.48**, regardless of unreleased metadata
on upstream main. The `@howaboua/pi/active-voice/v1` string is an event channel,
not an additional package. No Notes Compaction, Ask, Shepherdr or Sites package is
added.

The [release-pinned changelog](https://github.com/IgorWarzocha/howaboua-pi-stuff/blob/ef20cd8c21c14c84d65f586dd485388ad82fee23/packages/pi-codex-conversion/CHANGELOG.md)
matches the published artifact. The runtime delta adds an optional external notes
owner `allowsCompaction(reason)` guard before compaction work. A false result
yields to that owner's later hook, avoiding an unwanted summary when normal
compaction is disabled. The declaration and source match this behavior; remaining
artifact changes are release/API documentation and the package version.

All 17 pre-existing patched dist files are byte-identical to 3.0.49, and both
local additions remain absent upstream. The patch contents are unchanged and
renamed for 3.0.50, preserving every customization from the October 10 rebase.
Only conversion's root pin and resolved lock entry change in this follow-up.

Validation: clean `npm ci` with strict patch replay, all **63 tests**, typecheck,
`npm ls`, and `git diff --check` pass. The new lifecycle regression fails against
3.0.49 and passes against 3.0.50. It covers vetoes for manual, threshold and
overflow reasons before turn, notebook, voice or provider work; permissive and
legacy owners; and existing tree-handoff cancellation without an external owner.
Live provider requests, actual external Notes Compaction integration, encrypted
remote history, browser/audio/LAN hardware and macOS terminal interaction remain
unrun. No CI check runs or statuses were attached to the prior PR head; remote
checks are rechecked after pushing the final commit.

## October 10 maintenance (2026-10-10)

Discovered the used ecosystem from manifests, the lockfile, imports, loaders,
patches and tracking documentation. Independently fetched current registry
metadata and verified all 12 latest package tarballs against their published
SHA-512 integrity. Reviewed the packaged companion changelogs and
[tagged Pi changelogs](https://github.com/earendil-works/pi/tree/v1.1.0/packages).

- Conversion: **3.0.47 → 3.0.49**.
- Browser: **0.0.7 → 0.0.8**.
- Imagegen **0.0.10**, web-run **0.0.7**, and all eight used Pi packages remain
  current: `chord`, `pi-agent-core`, `pi-ai`, `pi-codemode`, `pi-coding-agent`,
  `pi-mcp`, `pi-telemetry`, `pi-tui` at **1.1.0**.
- Raise only the coding-agent peer minimum to **>=1.1.0**, matching conversion's
  published requirement. AI and TUI remain **>=1.0.0**. Browser's optional
  conversion peer now requires **>=3.0.48**, satisfied by the bundled version.
  Keep unrelated dependency resolutions and the Node 22.19+ host floor unchanged.

[Conversion 3.0.48–49](https://github.com/IgorWarzocha/howaboua-pi-stuff/blob/main/packages/pi-codex-conversion/CHANGELOG.md)
adds Ultrafast/Daybreak, audio-device selection, voice session handoff, external
notes support and the Remote-to-Notes shared-context fix. Nine of the 17 existing
patched dist files changed upstream; eight were byte-identical and both local
additions remain absent upstream. Rebased and regenerated all 19 patched files,
preserving Notebook/Compact V2 defaults, snapshots, quota countdowns, Option
shortcut labels, settings scope and idle deferral.

The custom footer displays `fast` or `ultrafast` using upstream's resolved service
tier. `/fast` turns either enabled tier off and turns an off family on as ordinary
Fast; other families and Daybreak stay unchanged. `PI_CODEX_FAST=ultrafast` blocks
the toggle just like boolean overrides. Conversion retains Daybreak and base-cost
estimate status without duplicating the speed badge. Voice controls retain
upstream ownership checks and notify on handoff reservation, transfer, stop and
completion; a forwarded call can still be stopped from the source session.

[Browser 0.0.8](https://github.com/IgorWarzocha/howaboua-pi-stuff/blob/main/packages/pi-browser/CHANGELOG.md)
returns help for empty calls and foregrounds screenshot targets to avoid focus
emulation timeouts. Invalid requests now fail during argument preparation; the
regression test covers that earlier rejection. No Sites assets or tools are
configured here, so the newly separated Sites package is not added.

Validation: clean `npm ci` with strict patch replay, all 60 tests,
`npm run typecheck`, and `git diff --check`. New tests cover Ultrafast persistence,
footer state, Daybreak/cost status, browser and notebook help, foreground capture
ordering, voice handoff/ownership, and external notes sharing while retaining
saved Remote identity. Existing snapshot, native patch execution, loader, MCP,
compaction-default, quota, editor and lifecycle tests remain in place.
Authenticated provider/Daybreak/Ultrafast requests, encrypted remote history,
real browser capture, audio hardware/LAN transfer and macOS terminal interaction
are not exercised by this automated run.

## Pi 1.1.0 compatibility (2026-10-08)

Reviewed the published manifests and [tagged Pi changelogs](https://github.com/earendil-works/pi/tree/v1.1.0/packages). All eight used Pi
packages (`chord`, `pi-agent-core`, `pi-ai`, `pi-codemode`, `pi-coding-agent`,
`pi-mcp`, `pi-telemetry`, `pi-tui`) resolve to 1.1.0. Conversion 3.0.47,
browser 0.0.7, imagegen 0.0.10, and web-run 0.0.7 remain the latest published
versions. The Node 22.19+ floor and Pi >=1.0.0 peer ranges are unchanged.

Pi now requires `AssistantMessageEventStream` from provider streams. Conversion
already uses its factory for the Codex transport, Responses proxy, and context
namespace router. Regression tests exercise transport errors/cancellation and
preserve recorded response duration through namespace routing. No conversion
patch changes are required.

The custom edit/write renderers are checked through Pi's actual tool component
with changing `outputPad`, recorded `durationMs`, expansion, and result replay.
Terminal test doubles implement the new `setProgramStatus` contract. Existing
loader, MCP bridge, fast-mode, voice, snapshot, editor, and lifecycle tests remain
in place. Pi's retry fixes, `agent_settled.aborted`, codemode output delimiters,
and MCP cancellation are host behavior and require no local override. The
unreleased theme-schema change is not part of this upgrade.

Validation: clean `npm ci` replays the existing conversion patch; all 53 tests,
`npm run typecheck`, and `git diff --check` pass. Live authenticated provider,
MCP OAuth, browser, and macOS terminal checks are not part of this automated run.

## Preserved customizations

Recommended defaults, display integration, and a fast-mode toggle:

- Give each `exec_command` shell the current Pi session, as Pi's bash tool does:
  drop inherited `PI_SESSION_ID`/`PI_SESSION_FILE`, then set the ID and, for a
  persisted session, the file. Code-mode custom tools
  drop the inherited pair. A shared `tools/exec/session-env.js` helper holds both.

- Display background-shell Alt shortcuts as Option (`⌥`) on macOS, including
  customized bindings. Other platforms and registered bindings stay unchanged.

- A right-aligned dictation button above the editor replaces dictation's footer
  status. It uses the Nerd Font microphone (`U+F130`), so configure a Nerd Font
  in your terminal. Connecting, listening/stop, and transcribing states follow
  the voice controller (including hotkeys); transition clicks are ignored.
  A Nerd Font waveform (`U+F147D`) Voice chat button sits beside Dictate and
  toggles the existing realtime conversation, becoming Stop chat while active.
  Realtime voice retains its footer status. The modes disable one another,
  and both buttons ignore clicks during connecting/reconnecting or a pending
  start/stop action. Hotkey and controller transitions update both controls.
  Clicks require Pi's fullscreen mode and do not request editor focus. Regular
  mode still displays state and retains the existing dictation hotkey.

- Keep upstream automatic runtime selection, All toolkit scope and Pi compaction defaults.
  Explicit global and trusted-folder settings remain authoritative.

- Capture bounded before/after file snapshots inside the existing patch mutation
  queue, including failed executions, and carry them through the display broker.
  They live in persisted display entries, not tool result details or model-facing
  output. Capture failures never replace execution results/errors. Paths that
  conversion's existing JS touched-path parser cannot identify fall back to the
  submitted patch; the upstream executor remains authoritative.
- Publish resolved fast-mode state on `pi-package:codex-fast-state` during Provider
  refresh and omit the duplicate fast label from Provider's status.
  The bundled loader bridges this event into the custom footer's existing state
  store. Settings, environment overrides and request service tier stay upstream.
- The internal `/openai-codex fast` command used by `/fast` toggles the current
  model family within the session. Resume retains the choice. Forks use their
  own launch defaults. The toggle and footer reuse upstream family resolution
  and preserve idle deferral without rewriting global or project settings.
  Legacy boolean settings migrate through upstream normalization.
  A valid `PI_CODEX_FAST` override blocks the toggle with an explicit warning.
- Carry each known quota window's reset timestamp through Provider's usage
  status and display compact countdowns next to its percentages. Duration, not
  primary/secondary position, identifies 5h and weekly windows. Unknown windows
  are not guessed. Reset timestamps accept seconds/milliseconds and relative
  reset durations. Countdown text updates on normal status renders; no extra
  polling or timer is introduced. The same cached response supplies both values.

`npm ci` runs `patch-package --error-on-fail`. To regenerate after editing the
installed dependency, normally run:

```sh
npx patch-package @howaboua/pi-codex-conversion
```

If npm's remote-tarball policy blocks patch-package's temporary install, use
`npm pack @howaboua/pi-codex-conversion@4.0.2` to obtain a pristine registry
package and generate a `git diff --no-index` against the changed files, with
`a/node_modules/...` and `b/node_modules/...` paths. Do not relax the policy.

Verify from a clean `npm ci`, then run `npm test`, `npm run typecheck`, and
`git diff --check`. Tests execute conversion's native patch tool and real broker,
then render persisted snapshots at narrow/wide widths. They also check that
execution result details and post-edit behavior remain unchanged.

For visual verification, remove the separate conversion installation from Pi's
enabled configuration, restart Pi with this package, and ask for edits to the
untracked `diff-preview-demo.ts` using Psychoscript and VM fallback. Check
token colors on added/removed lines, expansion, resizing, and the model-adjacent
fast label while toggling `/fast` and `/openai-codex openai`. Automated ANSI assertions do not
replace this terminal check. Keep the disposable demo out of commits.
