import assert from "node:assert/strict";
import test from "node:test";
import { EventEmitter } from "node:events";
import { syncAdapter } from "@howaboua/pi-codex-conversion/dist/adapter/activation/activation.js";
import { ALL_CODEX_ADAPTER_TOOL_NAMES } from "@howaboua/pi-codex-conversion/dist/adapter/activation/runtime-plan.js";
import { DEFAULT_CODEX_CONVERSION_CONFIG } from "@howaboua/pi-codex-conversion/dist/adapter/activation/config.js";

for (const admitted of [true, false]) {
  test(`view_media temporarily replaces view_image without widening admission (${admitted})`, () => {
    const bus = new EventEmitter();
    let active = ['exec', 'wait', 'read', ...(admitted ? ['view_image'] : [])];
    const pi = {events: {emit: (...args) => bus.emit(...args), on(name, fn) {bus.on(name, fn); return () => bus.off(name, fn);}},
      getAllTools: () => [...ALL_CODEX_ADAPTER_TOOL_NAMES, 'read', 'view_media'].map(name => ({name})),
      getActiveTools: () => active, setActiveTools: names => {active = names;}};
    const state = {config: structuredClone(DEFAULT_CODEX_CONVERSION_CONFIG)};
    const ctx = {hasUI: false, model: {provider: 'fixture', api: 'openai-responses', id: 'fixture'},
      sessionManager: {getBranch: () => [{type: 'custom', customType: 'pi-codex-conversion-native-nested-selection'}]}};
    syncAdapter(pi, ctx, state);
    assert.equal(active.includes('view_image'), admitted);
    active.push('view_media');
    syncAdapter(pi, ctx, state);
    assert.equal(active.includes('view_image'), false);
    syncAdapter(pi, ctx, state);
    active = active.filter(name => name !== 'view_media');
    syncAdapter(pi, ctx, state);
    assert.equal(active.includes('view_image'), admitted, 'restore only a previously admitted tool');
  });
}

import { createExecSessionManager } from '@howaboua/pi-codex-conversion/dist/tools/exec/session-manager.js';
import { getBundledToolBinaryPath } from '@howaboua/pi-codex-conversion/dist/tools/native/binary.js';
import { registerCodexShellLifecycle } from '@howaboua/pi-codex-conversion/dist/extension/shell-lifecycle.js';

test('background activity queries are read-only, session-scoped and disposed on shutdown', async t => {
  const binary = getBundledToolBinaryPath('exec_bridge');
  assert.ok(binary, 'this compatibility check requires the native shell bridge');
  const sessions = createExecSessionManager({bridgeBinaryPath: () => binary, minNonInteractiveExecYieldTimeMs: 1});
  t.after(() => sessions.shutdown());
  const bus = new EventEmitter(), handlers = new Map(), changes = [];
  const events = {emit: (...args) => bus.emit(...args), on(name, fn) {bus.on(name, fn); return () => bus.off(name, fn);}};
  const queryChannel = 'pi-codex-conversion:background-shells:query:v1';
  events.on('pi-codex-conversion:background-shells:changed:v1', event => changes.push(event));
  registerCodexShellLifecycle({events, on: (name, fn) => handlers.set(name, fn)}, sessions, () => false);
  function count(sessionId) {
    let result;
    events.emit(queryChannel, {protocol: 1, sessionId, reply: value => {result = value;}});
    return result;
  }
  const result = await sessions.exec({cmd: 'sleep 30', shell: '/bin/sh', login: false,
    ownerSessionId: 'owner', yield_time_ms: 1}, process.cwd());
  assert.ok(result.session_id);
  assert.equal(count('owner'), 1);
  assert.equal(count('other'), 0);
  const before = sessions.backgroundSessions('owner');
  assert.equal(count('owner'), 1);
  assert.deepEqual(sessions.backgroundSessions('owner'), before, 'query does not collect, terminate or acknowledge');
  await assert.rejects(sessions.terminateOwnedSession(result.session_id, 'other'));
  assert.equal(count('owner'), 1);
  await sessions.terminateOwnedSession(result.session_id, 'owner');
  await sessions.shutdown();
  assert.equal(count('owner'), 0);
  assert.ok(changes.some(event => event.sessionId === 'owner' && event.runningCount === 1));
  assert.ok(changes.some(event => event.sessionId === 'owner' && event.runningCount === 0));
  handlers.get('session_shutdown')();
  assert.equal(count('owner'), undefined, 'disposed query listener cannot answer');
});
