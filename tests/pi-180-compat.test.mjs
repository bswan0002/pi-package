import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import test from "node:test";

const agentEntry = import.meta.resolve("@earendil-works/pi-coding-agent");

test("opening an external session uses cwd defaults unless a custom directory was explicit", async t => {
  const dir = await mkdtemp(join(tmpdir(), "pi-session-storage-"));
  t.after(() => rm(dir, { recursive: true, force: true }));
  const child = spawnSync(process.execPath, ["--input-type=module", "-"], {
    encoding: "utf8", timeout: 30_000, env: { ...process.env, PI_CODING_AGENT_DIR: dir },
    input: `
      import assert from 'node:assert/strict';
      import { dirname, join } from 'node:path';
      import { SessionManager } from '@earendil-works/pi-coding-agent';
      const dir = process.env.PI_CODING_AGENT_DIR;
      const cwd = join(dir, 'project');
      const customDir = join(dir, 'custom-sessions');
      const source = SessionManager.create(cwd, customDir);
      source.appendMessage({role: 'user', content: [{type: 'text', text: 'fixture'}], timestamp: Date.now()});
      const file = source.getSessionFile();
      const baseline = SessionManager.create(cwd);
      const reopened = SessionManager.open(file);
      assert.equal(reopened.getCustomSessionDir(), undefined);
      assert.equal(reopened.usesDefaultSessionDir(), true);
      assert.equal(reopened.getSessionDir(), baseline.getSessionDir());
      assert.equal(reopened.getSessionFile(), file, 'opening does not move the existing file');
      reopened.newSession();
      assert.equal(dirname(reopened.getSessionFile()), baseline.getSessionDir());
      const custom = SessionManager.open(file, customDir);
      assert.equal(custom.getCustomSessionDir(), customDir);
      assert.equal(custom.usesDefaultSessionDir(), false);
      custom.newSession();
      assert.equal(dirname(custom.getSessionFile()), customDir);
      const movedCwd = join(dir, 'new-project');
      const moved = SessionManager.open(file, undefined, movedCwd);
      assert.equal(moved.getCwd(), movedCwd);
      assert.equal(moved.getSessionDir(), SessionManager.create(movedCwd).getSessionDir());
    `,
  });
  assert.equal(child.status, 0, child.error?.message ?? child.stderr + child.stdout);
});

test("offline OpenRouter stored image catalog migrates the old API without altering explicit mixed APIs", async () => {
  const { withPersonalizedCatalog } = await import(new URL("./core/remote-catalog-provider.js", agentEntry));
  const old = [{type: "image", provider: "openrouter", id: "fixture/chat", api: "openrouter-images", baseUrl: "https://fixture.invalid", customField: "keep"}];
  const mixed = [...old, {...old[0], id: "fixture/new-chat", api: "openrouter-chat-images"}];
  for (const models of [old, mixed]) {
    const original = structuredClone(models);
    const provider = withPersonalizedCatalog({id: "openrouter", getModels: () => [], getAllModels: () => []},
      () => assert.fail("offline restore must not personalize or access a provider"));
    await provider.refreshModels({ stored: {models}, allowNetwork: false, signal: new AbortController().signal,
      publish: async ({update}) => { update(); return true; } });
    const restored = provider.getAllModels();
    assert.equal(restored[0].api, models === old ? "openrouter-chat-images" : "openrouter-images");
    assert.equal(restored[0].customField, "keep");
    assert.equal(restored[0].baseUrl, old[0].baseUrl);
    assert.deepEqual(models, original, "stored input is not mutated");
  }
});
