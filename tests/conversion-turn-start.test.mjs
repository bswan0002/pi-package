import assert from "node:assert/strict";
import test from "node:test";
import { createCodexTurnLifecycle } from "@howaboua/pi-codex-conversion/dist/extension/turn-lifecycle.js";
import { DEFAULT_CODEX_CONVERSION_CONFIG } from "@howaboua/pi-codex-conversion/dist/adapter/activation/config.js";

test("custom-message and user starts preserve ordinary lifecycle preparation", async () => {
  const config = structuredClone(DEFAULT_CODEX_CONVERSION_CONFIG);
  let turns = 0;
  let activations = 0;
  const state = { config, codexTurnState: { beginTurn: () => turns++ }, contextWindows: { currentIdentity: () => "fixture" } };
  let began = 0;
  const pi = { events: { emit(name, request) { if (name === "pi-codex-provider:turn-coordination:v1") request.beforeStart = () => turns++; }, on() {} }, getAllTools: () => [], getActiveTools: () => [], setActiveTools() {} };
  const runtime = { state, autoReasoning: { begin: () => began++ } };
  const lifecycle = createCodexTurnLifecycle(pi, runtime, {}, { activate: () => activations++ }, { beforeTurn() {} });
  const ctx = { hasUI: false };
  await lifecycle.beforeAgentStart({ type: "before_agent_start", messageType: "custom", message: { role: "custom", customType: "fixture", content: "continue", display: false } }, ctx);
  assert.equal(turns, 1);
  assert.equal(activations, 1);
  assert.equal(began, 1, "custom starts still run lifecycle preparation");
  await lifecycle.beforeAgentStart({ type: "before_agent_start", messageType: "user", prompt: "save handoff" }, ctx);
  await lifecycle.beforeAgentStart({ type: "before_agent_start", messageType: "user", prompt: "different prompt" }, ctx);
  assert.equal(turns, 3);
  assert.equal(activations, 3);
  assert.equal(began, 3);
});
