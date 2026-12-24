import assert from "node:assert/strict";
import test from "node:test";
import { normalizeProviderConfig } from "../node_modules/@howaboua/pi-codex-provider/dist/adapter/activation/config.js";
import { resolveFastModeServiceTier } from "../node_modules/@howaboua/pi-codex-provider/dist/shared/transport/request-policy.js";
import { resolveProviderPolicy } from "../node_modules/@howaboua/pi-codex-provider/dist/adapter/provider-policy.js";
import { openAICodexProviderModels } from "../node_modules/@howaboua/pi-codex-provider/dist/providers/openai-codex/model-catalog.js";

test("GPT-6.3 Astra uses Responses Lite and caps Fast at priority", () => {
  const model = openAICodexProviderModels().find(({ id }) => id === "gpt-6.3-astra");
  assert.ok(model);
  const config = normalizeProviderConfig({ openai: { fast: { astra: "ultrafast" } } });
  assert.equal(resolveProviderPolicy({ model }, config).responsesFormat, "responses-lite");
  assert.equal(resolveFastModeServiceTier(config.openai.fast, model.id), "priority");
  assert.equal(resolveFastModeServiceTier(config.openai.fast, "gpt-6.2-astra"), "ultrafast");
});
