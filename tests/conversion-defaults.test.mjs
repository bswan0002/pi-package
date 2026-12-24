import {availableExecutionMode} from "@howaboua/pi-codex-conversion/dist/adapter/activation/execution-mode.js";
import assert from "node:assert/strict";
import { mkdtemp, mkdir, writeFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { DEFAULT_CODEX_CONVERSION_CONFIG, normalizeCodexConversionConfig } from "@howaboua/pi-codex-conversion/dist/adapter/activation/config.js";
import { readCodexConversionConfig, readEffectiveCodexConversionConfig } from "@howaboua/pi-codex-conversion/dist/adapter/activation/config-store.js";
import { resolveAdapterRuntimePlan } from "@howaboua/pi-codex-conversion/dist/adapter/activation/runtime-plan.js";

test("fresh conversion uses upstream Psychoscript and All toolkit defaults", async (t) => {
  const cwd = await mkdtemp(join(tmpdir(), "pi-conversion-defaults-"));
  t.after(() => rm(cwd, { recursive: true, force: true }));
  const configPath = join(cwd, "global.json");
  const config = readCodexConversionConfig(configPath);
  assert.equal(DEFAULT_CODEX_CONVERSION_CONFIG.notebook.enabled, true);
  assert.equal(config.notebook.enabled, true);
  assert.equal(config.scope.mode, "all");
  const plan = resolveAdapterRuntimePlan({ model: { provider: "openai-codex", api: "openai-codex-responses", id: "gpt-6-luna" } }, config, availableExecutionMode());
  assert.equal(plan.kind, "psychoscript");

  // Existing explicit preferences stay authoritative; missing keys inherit defaults.
  await writeFile(configPath, JSON.stringify({ notebook: { enabled: false }, compaction: { method: "v2" } }));
  assert.equal(readCodexConversionConfig(configPath).notebook.enabled, false);
  await writeFile(configPath, JSON.stringify({ openai: { fast: true } }));
  assert.equal(readCodexConversionConfig(configPath).notebook.enabled, true);

  await mkdir(join(cwd, ".pi"));
  await writeFile(join(cwd, ".pi/pi-codex-conversion.json"), JSON.stringify({ notebook: { enabled: false }, compaction: { method: "both" } }));
  const effective = (projectTrusted) => readEffectiveCodexConversionConfig({ cwd, globalConfigPath: configPath, projectTrusted, env: {} });
  assert.equal(effective(true).notebook.enabled, false);
  assert.equal(effective(false).notebook.enabled, true);
});

test("per-model scope uses exact provider/model rules and explicit Off wins over All", () => {
  const model = { provider: "azure", api: "azure-openai-responses", id: "gpt-5" };
  const plan = (config, candidate = model) => resolveAdapterRuntimePlan({ model: candidate }, normalizeCodexConversionConfig(config), availableExecutionMode());
  assert.equal(plan({}).kind, "psychoscript");
  assert.equal(plan({ scope: { mode: "automatic" } }).kind, "inactive");
  const selected = { scope: { mode: "selected", modelOverrides: { azure: { "gpt-5": true, "gpt-6-luna": false } } } };
  assert.equal(plan(selected).kind, "psychoscript");
  assert.equal(plan(selected, { ...model, provider: "another" }).kind, "inactive");
  assert.equal(plan(selected, { ...model, id: "gpt-6-luna" }).kind, "inactive");
  assert.equal(plan(selected, { ...model, id: "unlisted" }).kind, "inactive");
  assert.equal(plan({ scope: { mode: "all", modelOverrides: { azure: { "gpt-5": false } } } }).kind, "inactive");
  assert.equal(plan({ scope: { mode: "all", modelOverrides: {} } }).kind, "psychoscript");
});
