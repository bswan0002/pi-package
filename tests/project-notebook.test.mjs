import assert from "node:assert/strict";
import test from "node:test";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { getBuiltinModels } from "@earendil-works/pi-ai/providers/all";
import { SessionManager } from "@earendil-works/pi-coding-agent";
import { loadExtensions } from "../node_modules/@earendil-works/pi-coding-agent/dist/core/extensions/loader.js";

for (const trusted of [true, false]) {
  test(`bundled exec respects project trust across sessions (trusted=${trusted})`, async t => {
    const cwd = await mkdtemp(join(tmpdir(), "pi-notebook-"));
    t.after(() => rm(cwd, { recursive: true, force: true }));
    const previous = process.env.PI_CODING_AGENT_DIR;
    process.env.PI_CODING_AGENT_DIR = cwd;
    t.after(() => {
      if (previous === undefined) delete process.env.PI_CODING_AGENT_DIR;
      else process.env.PI_CODING_AGENT_DIR = previous;
    });
    const path = join(import.meta.dirname, "../extensions/codex-conversion/index.ts");
    const loaded = await loadExtensions([path], cwd);
    assert.deepEqual(loaded.errors, []);
    const ext = loaded.extensions[0];
    assert.equal(ext.tools.has("notebook"), false);
    assert.ok(ext.commands.has("notebook"));
    Object.assign(loaded.runtime, {
      getActiveTools: () => ["exec", "wait"],
      getAllTools: () => [...ext.tools.values()].map(t => t.definition),
      appendEntry() {}, getCommands: () => [],
    });
    const run = async code => {
      const ctx = {
        cwd, modelRegistry: {getRegisteredNativeProvider: () => undefined},
        isProjectTrusted: () => trusted, hasUI: false,
        model: getBuiltinModels("openai-codex").find(m => m.id === "gpt-6.3-astra"),
        sessionManager: SessionManager.inMemory(cwd), isIdle: () => true,
        executeTool: async () => { throw Error("Pi dispatch denied"); },
      };
      const result = await ext.tools.get("exec").definition.execute("cell", {code}, undefined, undefined, ctx);
      return result.content.map(item => item.text).join("\n");
    };
    assert.equal(await run('let privateValue = 1; store("sample",42);'), "OK");
    assert.equal(await run('text(load("sample")); text(typeof privateValue);'), trusted ? "42\nundefined" : "undefined\nundefined");
    const file = readFile(join(cwd, ".pi/notebook.json"), "utf8");
    if (trusted) assert.deepEqual(JSON.parse(await file), {sample: 42});
    else await assert.rejects(file, {code: "ENOENT"});
  });
}
