import assert from "node:assert/strict";
import { createRequire } from "node:module";
import test from "node:test";
import { DEFAULT_CODEX_CONVERSION_CONFIG } from "@howaboua/pi-codex-conversion/dist/adapter/activation/config.js";
import { resolveProviderPolicy } from "../node_modules/@howaboua/pi-codex-provider/dist/adapter/provider-policy.js";
import { normalizeProviderConfig } from "../node_modules/@howaboua/pi-codex-provider/dist/adapter/activation/config.js";

test("Provider custom-route transport requires explicit per-model opt-in independent of toolkit All", () => {
  const model = {provider: "fixture", api: "openai-responses", id: "gpt-6-luna"};
  const defaults = normalizeProviderConfig({});
  for (const mode of ["all", "automatic", "selected"]) {
    const config = normalizeProviderConfig({scope: {mode}});
    const policy = resolveProviderPolicy({model}, config);
    assert.equal(policy.configuredResponsesModel, false);
    assert.equal(policy.nativeReplay, false);
    assert.equal(policy.serviceTierOverride, false);
  }
  for (const rule of [true, false, null]) {
    const config = normalizeProviderConfig({scope: {modelOverrides: {fixture: {[model.id]: rule}}}});
    assert.equal(resolveProviderPolicy({model}, config).nativeReplay, rule === true);
    assert.equal(resolveProviderPolicy({model: {...model, id: "other"}}, config).nativeReplay, false);
  }
  assert.equal(resolveProviderPolicy({model: {...model, api: "openai-codex-responses"}}, defaults).codexTransport, true);
});

const require = createRequire(import.meta.resolve("@earendil-works/pi-coding-agent"));
const { createJiti } = require("jiti");
const jiti = createJiti(import.meta.url, { fsCache: false });
for (const companion of ["pi-codex-imagegen", "pi-codex-web-run"]) {
  test(`${companion} redacts backend details while preserving failure guidance`, async () => {
    const { codexProviderFailure } = await jiti.import(`../node_modules/@howaboua/${companion}/src/codex-runtime/auth-diagnostics.ts`);
    for (const [failure, expected] of [
      ["timeout", /timed out/],
      ["429 quota", /quota or rate limit/],
      ["503 server", /service failed/],
      ["socket", /connection failed/],
      ["invalid token", /auth unavailable/],
      ["unexpected", /request failed/],
    ]) {
      const error = codexProviderFailure(new Error(`${failure}: https://private.example/path raw-secret-value`), false);
      assert.match(error.message, expected);
      assert.doesNotMatch(error.message, /private\.example|raw-secret-value/);
    }
  });
}

test("empty notebook calls return help without starting the runtime", async () => {
  const { registerNotebookTool } = await import("@howaboua/pi-codex-conversion/dist/tools/ts-mode/notebook-tool.js");
  let tool;
  registerNotebookTool({ on() {}, events: { on: () => () => {}, emit() {} }, registerTool: value => { tool = value; } }, new Proxy({}, {
    get(_target, key) { if (key === "executionKind") return () => "ts"; assert.fail("help must not start the notebook runtime"); },
  }));
  for (const input of [{}]) {
    const result = await tool.execute("help", input);
    assert.deepEqual(result.details, { action: "discovery" });
    assert.match(result.content[0].text, /checkpoint/);
  }
});
