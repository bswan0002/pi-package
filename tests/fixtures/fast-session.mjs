import assert from "node:assert/strict";
import { EventEmitter } from "node:events";
import { SessionManager } from "@earendil-works/pi-coding-agent";
import { registerCodexProvider } from "../../node_modules/@howaboua/pi-codex-provider/dist/extension/register.js";

const [file, ...steps] = process.argv.slice(2);
const cwd = process.env.PI_CODING_AGENT_DIR;
const sessionManager = file === "new" ? SessionManager.create(cwd, cwd) : SessionManager.open(file);
if (file === "new")
  sessionManager.appendMessage({ role: "user", content: "fixture", timestamp: Date.now() });

const handlers = new Map();
const events = new EventEmitter();
const notices = [];
let badge, command, idle = true, settle;
events.on("pi-package:codex-fast-state", state => { badge = state; });
registerCodexProvider({
  events: {
    emit: events.emit.bind(events),
    on(name, fn) { events.on(name, fn); return () => events.off(name, fn); },
  },
  on(name, fn) { handlers.set(name, [...(handlers.get(name) ?? []), fn]); },
  registerCommand(name, value) { if (name === "codex-provider") command = value; },
  registerProvider() {}, registerMessageRenderer() {}, registerEntryRenderer() {},
  getSettings: () => ({}),
  appendEntry: (name, data) => sessionManager.appendCustomEntry(name, data),
});
const ctx = {
  cwd, sessionManager, hasUI: steps.includes("toggle"),
  model: { provider: "openai-codex", api: "openai-codex-responses", id: "gpt-6.3-astra" },
  modelRegistry: { getAll: () => [], getRegisteredNativeProvider: () => undefined },
  isProjectTrusted: () => true, isIdle: () => idle,
  waitForIdle: () => new Promise(resolve => { settle = resolve; }),
  ui: { notify: message => notices.push(message), setStatus() {} },
  abort() {},
};
async function emit(name, event = {}) {
  let result;
  for (const handler of handlers.get(name)) result = await handler(event, ctx);
  return result;
}
await emit("session_start");
for (const step of steps) {
  if (step === "toggle" || step === "pinned") {
    const count = sessionManager.getEntries().length;
    await command.handler("fast", ctx);
    assert.equal(sessionManager.getEntries().length, count + Number(step === "toggle"));
    if (step === "pinned") assert.match(notices.at(-1), /pinned by PI_CODEX_FAST/);
  } else if (step === "busy") {
    idle = false;
  } else if (step === "daybreak") {
    await command.handler("", ctx);
    assert.match(notices.at(-1), /Daybreak on/);
  } else if (step === "idle") {
    idle = true;
    settle();
    await new Promise(resolve => setImmediate(resolve));
  } else if (step.startsWith("model:")) {
    ctx.model.id = step.slice(6);
    await emit("model_select", { model: ctx.model });
  } else {
    const expected = step === "off" ? undefined : step;
    const request = await emit("before_provider_request", { payload: { model: ctx.model.id, input: [] } });
    assert.equal(request.service_tier, expected, JSON.stringify(notices));
    assert.deepEqual(badge, { active: true, fast: Boolean(expected), tier: expected });
  }
}
console.log(sessionManager.getSessionFile());
