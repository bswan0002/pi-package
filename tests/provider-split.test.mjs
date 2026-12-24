import assert from "node:assert/strict";
import { mkdtemp, mkdir, readFile, writeFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createRequire } from "node:module";
import test from "node:test";
import { readEffectiveProviderConfig, writeProviderConfigPatch, readLegacyCodexNotesConfig } from "../node_modules/@howaboua/pi-codex-provider/dist/adapter/activation/config-store.js";
import { readEffectiveCodexConversionConfig } from "@howaboua/pi-codex-conversion/dist/adapter/activation/config-store.js";
import { registerCompactionPreparation as oldRegister, prepareExtensionCompaction as oldPrepare } from "@howaboua/pi-codex-conversion/compaction";
import { prepareExtensionCompaction as providerPrepare } from "@howaboua/pi-codex-provider/compaction";
import { EventEmitter } from "node:events";
const { createJiti } = createRequire(import.meta.resolve("@earendil-works/pi-coding-agent"))("jiti");
const jiti = createJiti(import.meta.url, {fsCache: false});
const { seedLegacyGlobalVoiceConfig } = await jiti.import("../node_modules/@howaboua/pi-live-voice/src/config/migration.js");

test("split owners preserve legacy settings, trust boundaries, Notes intent and sparse Provider edits", async t => {
  const dir = await mkdtemp(join(tmpdir(), "pi-split-settings-"));
  t.after(() => rm(dir, {recursive: true, force: true}));
  await mkdir(join(dir, ".pi"));
  const legacyPath = join(dir, "pi-codex-conversion.json");
  const providerPath = join(dir, "pi-codex-provider.json");
  const legacy = {settingsVersion: 1, executionMode: "ts", scope: {mode: "selected", modelOverrides: {fixture: {allowed: true, blocked: false}}},
    openai: {fast: {luna: true}, daybreak: false}, compaction: {method: "both", continuity: "notes-and-compaction"},
    voice: {audioSetupCompleted: false, realtimeVoice: "marin", contextModel: null, realtimeShortcut: "ctrl+alt+v"},
    unrelated: {keep: "verbatim"}};
  const original = JSON.stringify(legacy);
  await writeFile(legacyPath, original);
  await writeFile(join(dir, ".pi/pi-codex-provider.json"), JSON.stringify({openai: {fast: {luna: false}}, scope: {modelOverrides: {fixture: {blocked: true}}}}));
  const location = {cwd: dir, globalConfigPath: providerPath, projectTrusted: false, env: {}};
  const provider = readEffectiveProviderConfig(location);
  assert.equal(provider.openai.fast.luna, true);
  assert.equal(provider.compaction.method, "both");
  assert.equal(provider.scope.modelOverrides.fixture.blocked, false);
  assert.equal(readEffectiveProviderConfig({...location, projectTrusted: true}).scope.modelOverrides.fixture.blocked, true);
  assert.equal(readLegacyCodexNotesConfig(location).continuity, "notes-and-compaction");
  const toolkit = readEffectiveCodexConversionConfig({...location, globalConfigPath: legacyPath, upgradeSettings: true});
  assert.equal(toolkit.executionMode, undefined);
  assert.equal(toolkit.scope.mode, "selected");
  assert.equal(toolkit.scope.modelOverrides.fixture.blocked, false);
  const voice = seedLegacyGlobalVoiceConfig(dir);
  assert.equal(voice.provider, "openai");
  assert.equal(voice.openai.audioSetupCompleted, false);
  assert.equal(voice.context.model, "off");
  assert.equal(voice.openai.realtimeVoice, "marin");
  assert.equal(voice.shortcuts.voice, "ctrl+alt+v");
  const migrated = await readFile(legacyPath, "utf8");
  const {executionMode, ...supported} = legacy;
  assert.deepEqual(JSON.parse(migrated), supported);
  assert.ok(writeProviderConfigPatch(location, "global", {openai: {fast: {luna: false}}}).ok);
  assert.deepEqual(JSON.parse(await readFile(providerPath, "utf8")), {settingsVersion: 1, openai: {fast: {luna: false}}});
  assert.equal(readEffectiveProviderConfig(location).compaction.method, "both");
  assert.equal(readEffectiveProviderConfig(location).scope.modelOverrides.fixture.blocked, false);
  assert.equal(await readFile(legacyPath, "utf8"), migrated);
  assert.deepEqual(seedLegacyGlobalVoiceConfig(dir), voice, "read-only voice migration is idempotent");
});

test("Wire keeps old Conversion and new Provider Notes preparation on one cancellation contract", async () => {
  const bus = new EventEmitter();
  const pi = {events: {emit: (...args) => bus.emit(...args), on(name, fn) {bus.on(name, fn); return () => bus.off(name, fn);}}};
  let calls = 0;
  const registration = oldRegister(pi, () => {calls++; return {cancel: true};});
  const event = {reason: "manual"}, ctx = {};
  assert.deepEqual(await providerPrepare(pi, event, ctx), {cancel: true});
  assert.deepEqual(await oldPrepare(pi, event, ctx), {cancel: true});
  assert.equal(calls, 1);
  registration.dispose();
});

test("encrypted checkpoints require the loaded Provider on the exact compatible route", async () => {
  const { assertOpaqueCheckpointRoute } = await import("@howaboua/pi-codex-conversion/dist/adapter/compaction/checkpoint-guard.js");
  const { createCodexCompactionLifecycle } = await import("../node_modules/@howaboua/pi-codex-provider/dist/extension/compaction-lifecycle.js");
  const { normalizeProviderConfig } = await import("../node_modules/@howaboua/pi-codex-provider/dist/adapter/activation/config.js");
  const bus = new EventEmitter();
  const pi = {on() {}, registerMessageRenderer() {}, registerEntryRenderer() {}, events: {
    emit: (...args) => bus.emit(...args), on(name, fn) {bus.on(name, fn); return () => bus.off(name, fn);},
  }};
  const model = {provider: "fixture", api: "openai-responses", id: "synthetic", baseUrl: "https://synthetic.invalid/v1"};
  const ctx = () => ({model, modelRegistry: {getApiKeyAndHeaders: async () => ({ok: true, apiKey: "synthetic-fixture-only"})}});
  const checkpoint = {type: "compaction", id: "fixture-checkpoint", summary: "[OpenAI native compaction checkpoint]", details: {
    strategy: "openai-responses-compaction-v2", provider: model.provider, api: model.api, model: model.id, baseUrl: model.baseUrl,
    compactedWindow: [{type: "compaction", encrypted_content: "synthetic-opaque-blob"}], createdAt: "2026-12-06T00:00:00Z",
  }};
  await assert.rejects(assertOpaqueCheckpointRoute(pi, ctx(), checkpoint), /Enable Pi Codex Provider/);
  const state = {config: normalizeProviderConfig({scope: {modelOverrides: {fixture: {synthetic: true}}}})};
  createCodexCompactionLifecycle(pi, {state});
  await assertOpaqueCheckpointRoute(pi, ctx(), checkpoint);
  await assert.rejects(assertOpaqueCheckpointRoute(pi, {...ctx(), model: {...model, baseUrl: "https://different.invalid/v1"}}, checkpoint), /compatible route/);
  state.config.scope.modelOverrides.fixture.synthetic = false;
  await assert.rejects(assertOpaqueCheckpointRoute(pi, ctx(), checkpoint), /compatible route/);
  await assertOpaqueCheckpointRoute(pi, ctx(), {...checkpoint, summary: "Readable portable summary"});
});
