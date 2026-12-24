import assert from "node:assert/strict";
import test from "node:test";
import { normalizeProviderConfig } from "../node_modules/@howaboua/pi-codex-provider/dist/adapter/activation/config.js";
import { normalizeVoiceConfig } from "../node_modules/@howaboua/pi-live-voice/src/config/schema.js";
import { resolveAdapterRuntimePlan } from "@howaboua/pi-codex-conversion/dist/adapter/activation/runtime-plan.js";
import { DEFAULT_CODEX_CONVERSION_CONFIG as defaults } from "@howaboua/pi-codex-conversion/dist/adapter/activation/config.js";

test("Provider adopts new defaults only for unset preferences", () => {
  const fresh = normalizeProviderConfig({});
  assert.equal(fresh.openai.autoRedeemResets, "pi");
  assert.equal(fresh.openai.redeemBeforeExpiryMinutes, 15);
  assert.equal(fresh.openai.intelligentPrewarming, true);
  assert.equal(fresh.compaction.v2UserMessageRetention, 16);
  const saved = normalizeProviderConfig({
    openai: { autoRedeemResets: "off", intelligentPrewarming: false },
    compaction: { v2UserMessageRetention: 64 },
  });
  assert.equal(saved.openai.autoRedeemResets, "off");
  assert.equal(saved.openai.intelligentPrewarming, false);
  assert.equal(saved.compaction.v2UserMessageRetention, 64);
});

test("Realtime voice stays separate from GPT Live and handoff audio stays opt-in", () => {
  const config = normalizeVoiceConfig({ openai: { realtimeVoice: "cedar", realtimeAlternateVoice: "marin" } });
  assert.equal(config.openai.realtimeVoice, "cedar");
  assert.equal(config.openai.realtimeAlternateVoice, "marin");
  assert.equal(config.openai.liveVoice, "gleam");
  assert.equal(config.openai.liveAlternateVoice, "meridian");
  assert.equal(config.nativeAudio.liveDelegation, false);
});

test("OpenAI ChatGPT OAuth does not offer mid-chat reasoning changes", () => {
  const model = { reasoning: true, compat: { supportsMidConvoEffort: true }, provider: "openai", api: "openai-responses", id: "gpt-6-luna" };
  for (const oauth of [false, true]) {
    const plan = resolveAdapterRuntimePlan({ model, modelRegistry: {isUsingOAuth: () => oauth} }, defaults, "psychoscript");
    assert.equal(plan.autoReasoning, !oauth);
  }
});

for (const pkg of ["pi-codex-imagegen", "pi-codex-web-run"]) {
  test(`${pkg} rejects insecure or credential-bearing provider addresses`, async () => {
    const { providerUrl } = await import(`../node_modules/@howaboua/${pkg}/src/shared/codex-http/urls.js`);
    assert.equal(providerUrl("https://example.invalid/api").hostname, "example.invalid");
    for (const bad of ["http://example.invalid", "https://user@example.invalid", "https://example.invalid/?q=x", "https://example.invalid/#x"]) {
      assert.throws(() => providerUrl(bad));
    }
  });
}

test("without optional Psychoscript the released selector falls back to VM and disables project files", async t => {
  const { copyFile, mkdtemp, rm } = await import("node:fs/promises");
  const { join } = await import("node:path");
  const { tmpdir } = await import("node:os");
  const { pathToFileURL } = await import("node:url");
  const dir = await mkdtemp(join(tmpdir(), "pi-no-interpreter-"));
  t.after(() => rm(dir, { recursive: true, force: true }));
  const path = join(dir, "execution-mode.mjs");
  await copyFile(new URL("../node_modules/@howaboua/pi-codex-conversion/dist/adapter/activation/execution-mode.js", import.meta.url), path);
  const { availableExecutionMode } = await import(pathToFileURL(path));
  const { notebookIsOn } = await import("@howaboua/pi-codex-conversion/dist/notebook/project.js");
  const trusted = { isProjectTrusted: () => true };
  assert.equal(availableExecutionMode(), "vm");
  assert.equal(notebookIsOn(trusted, { config: defaults, executionMode: availableExecutionMode() }), false);
  assert.equal(notebookIsOn(trusted, { config: { notebook: { enabled: false } }, executionMode: "psychoscript" }), false);
});
