import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import test from "node:test";

test("real bundled loader registers Provider first; local voice buttons stay lazy and honor setup", async t => {
  const dir = await mkdtemp(join(tmpdir(), "pi-voice-split-"));
  t.after(() => rm(dir, {recursive: true, force: true}));
  const script = `
    import assert from 'node:assert/strict';
    import { createRequire } from 'node:module';
    import { dirname, join } from 'node:path';
    import { fileURLToPath } from 'node:url';
    import { writeFile, readdir } from 'node:fs/promises';
    import { EventEmitter } from 'node:events';
    import net from 'node:net';
    globalThis.fetch = () => assert.fail('no network action during loader/setup smoke');
    net.Server.prototype.listen = () => assert.fail('no LAN listener during loader/setup smoke');
    const dir = process.env.PI_CODING_AGENT_DIR;
    await writeFile(join(dir, 'pi-codex-conversion.json'), JSON.stringify({voice: {audioSetupCompleted: false}}));
    const sdk = dirname(fileURLToPath(import.meta.resolve('@earendil-works/pi-coding-agent')));
    const { loadExtensions } = await import(join(sdk, 'core/extensions/loader.js'));
    const loaded = await loadExtensions([join(process.cwd(), 'extensions/codex-conversion/index.ts')], dir);
    assert.deepEqual(loaded.errors, []);
    const commands = [...loaded.extensions[0].commands.keys()];
    assert.ok(commands.indexOf('codex-provider') >= 0);
    assert.ok(commands.indexOf('codex-provider') < commands.indexOf('codex'));
    assert.ok(commands.includes('live-voice'));
    assert.ok(!commands.includes('codex-voice'));
    const { createJiti } = createRequire(import.meta.resolve('@earendil-works/pi-coding-agent'))('jiti');
    const { registerVoiceExtension } = await createJiti(import.meta.url, {fsCache: false}).import('./node_modules/@howaboua/pi-live-voice/src/register.ts');
    const bus = new EventEmitter(), handlers = new Map(), messages = [];
    const pi = {events: {emit: (...a) => bus.emit(...a), on(name, fn) {bus.on(name, fn); return () => bus.off(name, fn);}},
      on(name, fn) {const list = handlers.get(name) ?? []; list.push(fn); handlers.set(name, list);},
      registerShortcut() {}, registerCommand() {}, registerMessageRenderer() {}, registerEntryRenderer() {}, registerMarkdownTransformer() {},
      sendMessage: message => messages.push(message),
    };
    let button;
    const ctx = {cwd: dir, hasUI: true, mode: 'tui', isIdle: () => true, isProjectTrusted: () => false,
      ui: {setWidget(_key, factory) {if (factory) button = factory({requestRender() {}}, {fg: (_c, s) => s, bg: (_c, s) => s});},
        onTerminalInput: () => () => {}, notify() {}, setStatus() {}},
    };
    registerVoiceExtension(pi);
    for (const fn of handlers.get('session_start')) await fn({}, ctx);
    const line = button.render(100)[0];
    const x = line.indexOf('Dictate');
    button.handleMouse({type: 'click', button: 'left', x, y: 0, screenX: x, screenY: 0, width: 100, height: 1, shift: false, alt: false, ctrl: false});
    const deadline = Date.now() + 10000;
    while (!messages.length && Date.now() < deadline) await new Promise(resolve => setTimeout(resolve, 20));
    assert.equal(messages.length, 1, 'first local dictation requests setup instead of starting microphone/network');
    assert.match(JSON.stringify(messages[0]), /audioSetupCompleted/);
    for (const fn of handlers.get('session_shutdown')) await fn({}, ctx);
    assert.ok(!(await readdir(dir)).includes('pi-live-voice.json'), 'loading/setup does not persist voice preferences');
  `;
  const child = spawnSync(process.execPath, ["--input-type=module", "-"], {input: script, encoding: "utf8", timeout: 30000,
    env: {...process.env, PI_CODING_AGENT_DIR: dir}});
  assert.equal(child.status, 0, child.error?.message ?? child.stderr + child.stdout);
});
