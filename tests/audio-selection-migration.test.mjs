import assert from 'node:assert/strict';
import test from 'node:test';
import { EventEmitter } from 'node:events';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { SessionManager } from '@earendil-works/pi-coding-agent';
import { getBuiltinModels } from '@earendil-works/pi-ai/providers/all';
import { registerToolAudioHost } from '@howaboua/pi-codex-wire/audio';
import { syncAdapter } from '@howaboua/pi-codex-conversion/dist/adapter/activation/activation.js';
import { DEFAULT_CODEX_CONVERSION_CONFIG } from '@howaboua/pi-codex-conversion/dist/adapter/activation/config.js';
import { ALL_CODEX_ADAPTER_TOOL_NAMES } from '@howaboua/pi-codex-conversion/dist/adapter/activation/runtime-plan.js';
import { NESTED_ADAPTER_TOOL_NAMES } from '@howaboua/pi-codex-conversion/dist/adapter/activation/tool-set.js';
import { recordNativeNestedSelection } from '@howaboua/pi-codex-conversion/dist/adapter/activation/native-nested-selection.js';
const oldDefault = NESTED_ADAPTER_TOOL_NAMES.filter(name => name !== 'read_audio');
const model = getBuiltinModels('openai-codex').find(model => model.id === 'gpt-6.3-astra');

for (const mode of ['vm', 'code', 'ts', 'psychoscript', 'psychoscript-notebook']) {
  for (const [label, nested, marker, expected] of [
    ['narrowed', ['view_image'], {}, false],
    ['empty', [], {}, false],
    ['almost complete default', oldDefault.filter(name => name !== 'models'), {}, false],
    ['complete old default', [...oldDefault, 'bash', 'edit', 'write'], {}, true],
    ['full nested but narrowed native tools', oldDefault, {}, false],
    ['unmarked narrowed', ['apply_patch'], null, false],
    ['unmarked legacy opaque', [], null, false],
    ['current explicit exclusion', oldDefault, {readAudioDeferred:false}, false],
    ['already admitted but host deferred', oldDefault, {readAudioDeferred:true}, true],
  ]) {
    test(`${mode}: saved ${label} audio admission survives resume without widening selection`, async t => {
      const cwd = await mkdtemp(join(tmpdir(), 'pi-audio-selection-'));
      t.after(() => rm(cwd, {recursive:true, force:true}));
      const saved = SessionManager.create(cwd, cwd);
      saved.appendMessage({role:'user', content:'Synthetic saved selection', timestamp:Date.now()});
      const initial = ['exec','wait', ...(['ts', 'psychoscript-notebook'].includes(mode) ? ['notebook'] : []), 'read', ...nested];
      saved.appendMessage({role:'system',content:'',toolsAdded:initial.map(name => ({name, description:name,parameters:{type:'object'}})),timestamp:Date.now()});
      if (marker !== null) saved.appendCustomEntry('pi-codex-conversion-native-nested-selection',marker);
      const sessionManager = SessionManager.open(saved.getSessionFile(),cwd);
      let active = [...initial];
      const bus = new EventEmitter();
      const pi = {events:{emit:(...args)=>bus.emit(...args),on(name,fn){bus.on(name,fn);return()=>bus.off(name,fn);}},
        // Every tool is registered, so safety cannot rely on a separate allowlist.
        getAllTools:()=>[...ALL_CODEX_ADAPTER_TOOL_NAMES,'read'].map(name=>({name})),
        getActiveTools:()=>active,setActiveTools:names=>{active=names;},
        appendEntry:(name,data)=>sessionManager.appendCustomEntry(name,data)};
      registerToolAudioHost(pi,()=>true);
      const ctx = {model,hasUI:false,sessionManager};
      let state = {config:structuredClone(DEFAULT_CODEX_CONVERSION_CONFIG),executionMode:mode};
      syncAdapter(pi,ctx,state);
      assert.equal(active.includes('read_audio'),expected);
      recordNativeNestedSelection(pi,ctx,Boolean(state.readAudioDeferred));
      const selection = [...active];
      syncAdapter(pi,ctx,state);
      state = {config:structuredClone(DEFAULT_CODEX_CONVERSION_CONFIG),executionMode:mode};
      syncAdapter(pi,{...ctx,sessionManager:SessionManager.open(saved.getSessionFile(),cwd)},state);
      assert.deepEqual(active,selection,'repeat activation and reload preserve admission');
    });
  }
}

test('fresh upstream default still admits audio with a capable host', () => {
  const bus = new EventEmitter(); let active = ['read','bash','edit','write'];
  const pi = {events:{emit:(...args)=>bus.emit(...args),on(name,fn){bus.on(name,fn);return()=>bus.off(name,fn);}},
    getAllTools:()=>[...ALL_CODEX_ADAPTER_TOOL_NAMES,...active].map(name=>({name})),getActiveTools:()=>active,setActiveTools:names=>{active=names;}};
  registerToolAudioHost(pi,()=>true);
  syncAdapter(pi,{model,hasUI:false,sessionManager:{getBranch:()=>[]}}, {config:structuredClone(DEFAULT_CODEX_CONVERSION_CONFIG)});
  assert.ok(active.includes('read_audio'));
});
