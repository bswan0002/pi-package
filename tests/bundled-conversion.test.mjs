import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import test from "node:test";

test("Pi's real loader registers bundled conversion once and preserves edit/write in both load orders", async (t) => {
  const cwd = await mkdtemp(join(tmpdir(), "pi-bundled-load-"));
  t.after(() => rm(cwd, { recursive: true, force: true }));
  const script = `
    import assert from 'node:assert/strict';
    import { dirname, join } from 'node:path';
    import { fileURLToPath } from 'node:url';
    import { readFile } from 'node:fs/promises';
    const sdk = dirname(fileURLToPath(import.meta.resolve('@earendil-works/pi-coding-agent')));
    const { loadExtensions } = await import(join(sdk, 'core/extensions/loader.js'));
    const paths = ['extensions/codex-conversion/index.ts', 'extensions/diff/index.ts'].map(p => join(process.cwd(), p));
    for (const order of [paths, [...paths].reverse(), [paths[1]]]) {
      const loaded = await loadExtensions(order, process.env.PI_CODING_AGENT_DIR);
      assert.deepEqual(loaded.errors, []);
      assert.equal(loaded.extensions.filter(e => e.tools.has('apply_patch')).length, order.length === 2 ? 1 : 0);
      const diff = loaded.extensions.find(e => e.entryRenderers?.has('pi-package:apply-patch-diff'));
      assert.deepEqual([...diff.tools.keys()].sort(), ['edit', 'write']);
      const path = join(process.env.PI_CODING_AGENT_DIR, 'ordinary.ts');
      await diff.tools.get('write').definition.execute('write', {path, content: 'const n = 1;\\n'}, undefined, undefined, {});
      await diff.tools.get('edit').definition.execute('edit', {path, edits: [{oldText: 'const n = 1;', newText: 'const n = 2;'}]}, undefined, undefined, {});
      assert.equal(await readFile(path, 'utf8'), 'const n = 2;\\n');
      const conversion = loaded.extensions.find(e => e.tools.has('apply_patch'));
      if (conversion) {
        const entries = [];
        loaded.runtime.appendEntry = (customType, data) => entries.push({customType, data});
        const input = '*** Begin Patch\\n*** Delete File: ' + path + '\\n*** End Patch';
        const result = await conversion.tools.get('apply_patch').definition.execute('delete', {input}, undefined, undefined, {cwd: process.env.PI_CODING_AGENT_DIR});
        assert.equal(result.content[0].text, 'OK', 'exact upstream acknowledgement keeps snapshots in details');
        for (const handler of conversion.handlers.get('tool_result')) {
          await handler({toolName: 'apply_patch', toolCallId: 'delete', input: {input}, ...result, isError: false});
        }
        for (const handler of conversion.handlers.get('turn_end')) {
          await handler({message: {role: 'assistant', stopReason: 'error'}}, {sessionManager: {getSessionId: () => 'test'}});
        }
        assert.equal(entries.length, 1);
        assert.equal(entries[0].data.files[0].before, 'const n = 2;\\n');
        const component = diff.entryRenderers.get(entries[0].customType)(entries[0], {expanded: true}, {fg: (_role, s) => s, bold: s => s});
        assert.ok(component.render(80).some(line => line.includes('const')));
      }
    }
  `;
  const child = spawnSync(process.execPath, ["--input-type=module", "-"], {
    input: script, encoding: "utf8", timeout: 30_000,
    env: { ...process.env, PI_CODING_AGENT_DIR: cwd },
  });
  assert.equal(child.status, 0, child.error?.message ?? child.stderr + child.stdout);
});

test("bundled companions load and compose in either order across all modes", async (t) => {
  const cwd = await mkdtemp(join(tmpdir(), "pi-companion-load-"));
  t.after(() => rm(cwd, { recursive: true, force: true }));
  const script = `
    import assert from 'node:assert/strict';
    import { dirname, join } from 'node:path';
    import { fileURLToPath } from 'node:url';
    const sdk = dirname(fileURLToPath(import.meta.resolve('@earendil-works/pi-coding-agent')));
    const { loadExtensions } = await import(join(sdk, 'core/extensions/loader.js'));
    const { syncAdapter } = await import('@howaboua/pi-codex-conversion/dist/adapter/activation/activation.js');
    const { createEventBus } = await import(join(sdk, 'core/event-bus.js'));
    const { getCodeModeExtensionToolSnapshot } = await import('@howaboua/pi-codex-conversion/dist/code-mode-extension-tools.js');
    const { DEFAULT_CODEX_CONVERSION_CONFIG } = await import('@howaboua/pi-codex-conversion/dist/adapter/activation/config.js');
    const { createPiCodeModeBridge } = await import('@howaboua/pi-codex-conversion/dist/adapter/code-mode/pi-tools.js');
    const { createRequire } = await import('node:module');
    const { createJiti } = createRequire(import.meta.resolve('@earendil-works/pi-coding-agent'))('jiti');
    const { discoverRealtimeWebSearch } = await createJiti(import.meta.url).import('./node_modules/@howaboua/pi-live-voice/src/providers/openai/realtime-web-search.js');
    const paths = ['codex-conversion', 'codex-web-run', 'codex-imagegen', 'browser', 'fast', 'notes-compaction'].map(p => join(process.cwd(), 'extensions', p, 'index.ts'));
    for (const order of [paths, [...paths].reverse()]) {
      const events = createEventBus();
      const loaded = await loadExtensions(order, process.env.PI_CODING_AGENT_DIR, events);
      assert.deepEqual(loaded.errors, []);
      const search = discoverRealtimeWebSearch({ events });
      assert.equal(search?.protocol, 1);
      assert.equal(typeof search?.run, 'function');
      const tools = loaded.extensions.flatMap(e => [...e.tools.values()].map(t => t.definition));
      const names = tools.map(t => t.name);
      for (const name of ['exec', 'wait']) {
        assert.equal(tools.find(t => t.name === name).reachesTools({}), 'all',
          name + ' must wait for connecting MCP tools before dynamic execution');
      }
      assert.equal(tools.find(t => t.name === 'exec').reachesTools({code: 'tools[computedName]()'}), 'all');
      for (const name of ['exec', 'wait', 'notebook']) {
        assert.equal(tools.find(t => t.name === name).executionMode, 'sequential');
      }
      assert.equal(names.filter(n => n === 'web_run').length, 1);
      assert.equal(names.filter(n => n === 'imagegen').length, 1);
      assert.equal(names.filter(n => n === 'browser').length, 1);
      assert.equal(loaded.extensions.filter(e => e.commands.has('browser')).length, 1);
      assert.ok(!names.includes('ask_user_question'));
      assert.ok(!names.includes('brave_search'));
      assert.ok(!names.includes('openai_image'));
      assert.ok(!loaded.extensions.some(e => e.commands.has('openai-image')));
      let active = [...names, 'read', 'edit', 'write', 'bash'];
      loaded.runtime.getActiveTools = () => active;
      loaded.runtime.setActiveTools = names => { active = names; };
      loaded.runtime.getAllTools = () => [...new Set([...names, 'read', 'edit', 'write', 'bash'])].map(name => ({name}));
      const pi = { events, getActiveTools: () => active,
        setActiveTools: names => { active = names; }, getAllTools: loaded.runtime.getAllTools };
      const bridge = createPiCodeModeBridge(pi);
      // Include all explicit names in Pi's callable fixture: gated registrations
      // must reserve their names even when their explicit integration is inactive.
      bridge.prepareLoadout({ declared: [], getExposure: () => "direct", callable: [...tools, { name: 'ordinary_extension', description: 'Auto imported', parameters: { type: 'object' } }], getNamespace: () => undefined });
      const config = structuredClone(DEFAULT_CODEX_CONVERSION_CONFIG);
      config.scope.mode = 'all';
      const state = { config };
      for (const mode of ['vm', 'code', 'ts', 'psychoscript', 'psychoscript-notebook']) {
        state.executionMode = mode;
        for (const model of [
          {provider: 'anthropic', api: 'anthropic-messages', id: 'claude'},
          {provider: 'openai-codex', api: 'openai-codex-responses', id: 'gpt-6-luna'},
          {provider: 'renamed', api: 'openai-codex-responses', id: 'gpt-6-luna'},
          {provider: 'openai', api: 'openai-responses', id: 'gpt-6-luna'},
        ]) {
          const ctx = {model, hasUI: false, sessionManager: {getBranch: () => []}};
          syncAdapter(pi, ctx, state);
          for (const name of ['web_run', 'imagegen', 'browser']) {
            assert.ok(active.includes(name), name + ' must remain active for persisted resume admission');
          }
          const snapshot = getCodeModeExtensionToolSnapshot(pi, ctx, { refreshGates: true, eligibleTopLevelNames: names });
          const imported = bridge.getTools(snapshot.allToolNames);
          const nested = [...snapshot.tools, ...imported];
          assert.ok(imported.some(t => t.name === 'ordinary_extension'));
          for (const name of ['web_run', 'imagegen', 'browser']) {
            assert.ok(!imported.some(t => t.name === name), name + ' explicit integration must win');
            assert.equal(nested.filter(t => (t.topLevelName ?? t.name) === name).length, 1);
          }
          for (const name of ['browser', 'imagegen']) {
            const companion = nested.find(t => (t.topLevelName ?? t.name) === name);
            assert.equal(companion.discovery, 'empty');
            assert.equal(companion.deferLoading, true);
          }
          const excluded = getCodeModeExtensionToolSnapshot(pi, ctx, { eligibleTopLevelNames: [] });
          assert.equal(excluded.tools.length, 0, 'Pi tool eligibility remains authoritative');
          assert.ok(excluded.allToolNames.includes('web_run'), 'ineligible names remain reserved');
          assert.ok(nested.some(t => t.topLevelName === 'web_run'));
          assert.ok(nested.some(t => t.topLevelName === 'imagegen'));
          assert.ok(nested.some(t => t.topLevelName === 'browser'));
        }
      }
    }
  `;
  const child = spawnSync(process.execPath, ["--input-type=module", "-"], {
    input: script, encoding: "utf8", timeout: 30_000,
    env: { ...process.env, PI_CODING_AGENT_DIR: cwd },
  });
  assert.equal(child.status, 0, child.error?.message ?? child.stderr + child.stdout);
});

test("Pi discovers the complete package manifest with its pinned companions", async t => {
  const cwd = await mkdtemp(join(tmpdir(), "pi-package-entry-"));
  t.after(() => rm(cwd, { recursive: true, force: true }));
  const script = `
    import assert from 'node:assert/strict';
    import { dirname, join } from 'node:path';
    import { fileURLToPath } from 'node:url';
    import { readFile } from 'node:fs/promises';
    const sdk = dirname(fileURLToPath(import.meta.resolve('@earendil-works/pi-coding-agent')));
    const { discoverAndLoadExtensions } = await import(join(sdk, 'core/extensions/loader.js'));
    const manifest = JSON.parse(await readFile('package.json', 'utf8'));
    const paths = manifest.pi.extensions.map(p => join(process.cwd(), p));
    const loaded = await discoverAndLoadExtensions(paths, process.env.PI_CODING_AGENT_DIR, process.env.PI_CODING_AGENT_DIR);
    assert.deepEqual(loaded.errors, []);
    const codex = loaded.runtime.pendingNativeProviderRegistrations.filter(({ provider }) => provider.id === 'openai-codex');
    assert.equal(codex.length, 1);
    const astra = codex[0].provider.getModels().filter(({ id }) => id === 'gpt-6.3-astra');
    assert.equal(astra.length, 1);
    assert.equal(astra[0].api, 'openai-codex-responses');
    assert.equal(astra[0].thinkingLevelMap.off, null);
    assert.equal(loaded.extensions.length, 11);
    const tools = loaded.extensions.flatMap(e => [...e.tools.keys()]);
    for (const name of ['exec', 'wait', 'notebook', 'apply_patch', 'browser', 'imagegen', 'web_run', 'edit', 'write']) {
      assert.equal(tools.filter(n => n === name).length, 1, name + ' registers exactly once');
    }
    assert.ok(loaded.extensions.some(e => e.commands.has('fast')));
    assert.ok(loaded.extensions.some(e => e.entryRenderers?.has('pi-package:apply-patch-diff')));
  `;
  const child = spawnSync(process.execPath, ["--input-type=module", "-"], {
    input: script, encoding: "utf8", timeout: 30_000,
    env: { ...process.env, PI_CODING_AGENT_DIR: cwd },
  });
  assert.equal(child.status, 0, child.error?.message ?? child.stderr + child.stdout);
});
