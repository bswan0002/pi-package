import assert from 'node:assert/strict';
import test from 'node:test';
import { EventEmitter } from 'node:events';
import { mkdtemp, writeFile, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { InMemoryModelsStore } from '@earendil-works/pi-ai';
import { getBuiltinModels } from '@earendil-works/pi-ai/providers/all';
import { registerToolAudioHost, toolAudioFromDetails, orderedToolBlocks } from '@howaboua/pi-codex-wire/audio';
import { createReadAudioTool } from '@howaboua/pi-codex-conversion/dist/tools/read-audio/tool.js';
import { syncAdapter } from '@howaboua/pi-codex-conversion/dist/adapter/activation/activation.js';
import { ALL_CODEX_ADAPTER_TOOL_NAMES } from '@howaboua/pi-codex-conversion/dist/adapter/activation/runtime-plan.js';
import { DEFAULT_CODEX_CONVERSION_CONFIG } from '@howaboua/pi-codex-conversion/dist/adapter/activation/config.js';
import { projectCodeModeMcpSections, announcedMcpServers } from '@howaboua/pi-codex-conversion/dist/prompt/mcp-server-section.js';
import { openAICodexProviderModels } from '../node_modules/@howaboua/pi-codex-provider/dist/providers/openai-codex/model-catalog.js';
import { CodexRecoveryBudget } from '../node_modules/@howaboua/pi-codex-provider/dist/providers/openai-codex/transport/recovery-budget.js';
import { createCodexHttpError, isRetryableCodexStreamError } from '../node_modules/@howaboua/pi-codex-provider/dist/providers/openai-codex/stream-events.js';
import { audioRejection } from '../node_modules/@howaboua/pi-codex-provider/dist/providers/openai-codex/errors.js';
import { persistentSelected, selectPersistent } from '../node_modules/@howaboua/pi-codex-provider/dist/persistent/state.js';

const model = getBuiltinModels('openai-codex').find(model => model.id === 'gpt-6.3-astra');
function eventApi() {
  const bus = new EventEmitter();
  return {events: {emit: (...args) => bus.emit(...args), on(name, fn) {bus.on(name, fn); return () => bus.off(name, fn);}}};
}

test('native Astra and Sol catalog metadata retains Pi image and reasoning limits', () => {
  const catalog = openAICodexProviderModels();
  for (const id of ['gpt-6.3-astra', 'gpt-6.2-sol']) {
    assert.deepEqual(catalog.find(m => m.id === id), getBuiltinModels('openai-codex').find(m => m.id === id));
    assert.ok(catalog.some(m => m.id === id));
  }
});

for (const admitted of [false, true]) {
  test(`audio host suppression preserves current saved admission (${admitted})`, () => {
    const pi = eventApi();
    let available = true, host = false, active = ['exec', 'wait', 'read', ...(admitted ? ['read_audio'] : [])];
    pi.getAllTools = () => [...ALL_CODEX_ADAPTER_TOOL_NAMES, 'read'].filter(n => available || n !== 'read_audio').map(name => ({name}));
    pi.getActiveTools = () => active;
    pi.setActiveTools = names => {active = names;};
    const off = registerToolAudioHost(pi, () => host);
    const ctx = {model, hasUI: false, sessionManager: {getBranch: () => [{type: 'custom', customType: 'pi-codex-conversion-native-nested-selection', data: {readAudioDeferred: false}}]}};
    const state = {config: structuredClone(DEFAULT_CODEX_CONVERSION_CONFIG)};
    syncAdapter(pi, ctx, state);
    assert.equal(active.includes('read_audio'), false);
    host = true;
    syncAdapter(pi, ctx, state);
    assert.equal(active.includes('read_audio'), admitted);
    host = false;
    syncAdapter(pi, ctx, state);
    available = false;
    host = true;
    syncAdapter(pi, ctx, state);
    assert.equal(active.includes('read_audio'), false, 'unavailable tools cannot be restored');
    off();
  });
}

test('local audio requires a capable host, respects cancellation and keeps block order', async t => {
  const cwd = await mkdtemp(join(tmpdir(), 'pi-audio-fixture-'));
  t.after(() => rm(cwd, {recursive: true, force: true}));
  const pi = eventApi(), tool = createReadAudioTool(pi, {customRendering: false});
  const ctx = {cwd, model};
  await assert.rejects(tool.execute('call', {path: 'missing.wav'}, undefined, undefined, ctx), /requires a model and provider/);
  const off = registerToolAudioHost(pi, () => true);
  t.after(off);
  const wav = Buffer.alloc(44 + 3200);
  wav.write('RIFF'); wav.writeUInt32LE(wav.length - 8, 4); wav.write('WAVEfmt ', 8);
  wav.writeUInt32LE(16, 16); wav.writeUInt16LE(1, 20); wav.writeUInt16LE(1, 22);
  wav.writeUInt32LE(16000, 24); wav.writeUInt32LE(32000, 28); wav.writeUInt16LE(2, 32); wav.writeUInt16LE(16, 34);
  wav.write('data', 36); wav.writeUInt32LE(3200, 40);
  await writeFile(join(cwd, 'silence.wav'), wav);
  const result = await tool.execute('cell/1', {path: 'silence.wav'}, undefined, undefined, ctx);
  const clips = toolAudioFromDetails(result.details);
  assert.equal(clips.length, 1);
  assert.match(clips[0].audio_url, /^data:audio\/wav;base64,/);
  assert.deepEqual(orderedToolBlocks([...result.content, {type: 'image', data: 'fixture'}], clips).map(b => b.type), ['text', 'input_audio', 'image']);
  const abort = new AbortController(); abort.abort();
  await assert.rejects(tool.execute('call', {path: 'silence.wav'}, abort.signal, undefined, ctx), /abort/i);
  await assert.rejects(tool.execute('call', {path: 'silence.wav'}, undefined, undefined, {...ctx, model: {...model, id: 'gpt-6.2-sol'}}), /requires a model and provider/);
  assert.equal(audioRejection(400, {code:'audio_too_large', message:'The combined audio input is too large.'}), 'combined_limit');
  assert.equal(audioRejection(400, {code:'audio_too_large', message:'One clip is too large.'}), 'invalid_audio');
  assert.equal(audioRejection(403, {code:'audio_too_large', message:'The combined audio input is too large.'}), undefined);
});

test('MCP discovery uses recorded connecting namespaces without changing saved prompts', () => {
  const section = '<codemode>\nNamespaces of tools scripts can call; a namespace is not a tool, api("<namespace>") shows its tools:\n- mcp__fixture (connecting: its tools are not listed yet; a call to one by name waits for it): synthetic\n</codemode>';
  const messages = [{role:'system', sections:{codemode:section}}];
  const result = projectCodeModeMcpSections(messages, name => name);
  assert.match(result[0].sections.codemode, /tools.mcp__fixture\(\).*call waits for connection/);
  assert.equal(messages[0].sections.codemode, section);
  assert.deepEqual([...announcedMcpServers(messages)], ['mcp__fixture']);
  assert.equal(projectCodeModeMcpSections(messages, undefined), messages);
  assert.deepEqual([...announcedMcpServers([...messages, {role:'system', sections:{codemode:''}}])], []);
});

test('retry advice respects caller limits and does not revive terminal errors', async () => {
  const advised = createCodexHttpError('busy', 'server_is_overloaded', 503, performance.now() + 600000);
  assert.equal(isRetryableCodexStreamError(advised), true);
  const unlimited = new CodexRecoveryBudget({maxRetryDelayMs: 0});
  assert.ok(unlimited.planRetry(advised, 1).delayMs > 590000);
  assert.ok(new CodexRecoveryBudget({maxRetryDelayMs: 300000}).planRetry(advised, 1).rejection);
  const absent = createCodexHttpError('busy', 'server_is_overloaded', 503);
  assert.equal(isRetryableCodexStreamError(absent), false);
  assert.equal(unlimited.planRetry(absent, 1).delayMs, undefined);
  assert.equal(isRetryableCodexStreamError(createCodexHttpError('quota', 'insufficient_quota', 429, performance.now()+1000)), false);
  const abort = new AbortController(); abort.abort();
  await assert.rejects(new CodexRecoveryBudget({signal:abort.signal, maxRetryDelayMs:0}).waitBeforeRetry(advised, unlimited.planRetry(advised,1)), /abort/i);
});

test('Persistent is opt-in, branch-scoped and not inherited by a fork', () => {
  const branch = []; let id = 'original';
  const ctx = {sessionManager:{getBranch:()=>branch, getSessionId:()=>id}};
  const pi = {appendEntry:(customType,data)=>branch.push({type:'custom',customType,data})};
  assert.equal(persistentSelected(ctx), false);
  selectPersistent(pi, ctx, true);
  assert.equal(persistentSelected(ctx), true);
  assert.equal(persistentSelected({...ctx}), true, 'resume retains the branch choice');
  id = 'fork'; assert.equal(persistentSelected(ctx), false);
  id = 'original'; selectPersistent(pi, ctx, false);
  assert.equal(persistentSelected(ctx), false);
});

test('native Provider registration preserves explicit models.json overrides', async t => {
  const cwd = await mkdtemp(join(tmpdir(), 'pi-catalog-fixture-'));
  t.after(() => rm(cwd, {recursive:true, force:true}));
  const {ModelRuntime} = await import('../node_modules/@earendil-works/pi-coding-agent/dist/core/model-runtime.js');
  const {ModelRegistry} = await import('@earendil-works/pi-coding-agent');
  const {AuthStorage} = await import('../node_modules/@earendil-works/pi-coding-agent/dist/core/auth-storage.js');
  const {registerOpenAICodexCustomProvider} = await import('../node_modules/@howaboua/pi-codex-provider/dist/providers/openai-codex-custom-provider.js');
  const modelsPath = join(cwd, 'models.json');
  const saved = JSON.stringify({providers:{'openai-codex':{models:[{id:'gpt-6.3-astra',name:'Explicit Astra',contextWindow:123456,maxTokens:4096}]}}});
  await writeFile(modelsPath, saved);
  const runtime = await ModelRuntime.create({credentials:AuthStorage.inMemory(), modelsPath, modelsStore:new InMemoryModelsStore(), allowModelNetwork:false, refreshOnCreate:false});
  const registry = new ModelRegistry(runtime);
  registerOpenAICodexCustomProvider({registerProvider: provider => registry.registerProvider(provider)}, {});
  assert.equal(registry.find('openai-codex','gpt-6.3-astra').name, 'Explicit Astra');
  assert.equal(registry.find('openai-codex','gpt-6.3-astra').contextWindow,123456);
  assert.equal(registry.find('openai-codex','gpt-6.3-astra').maxTokens,4096);
  assert.equal(await readFile(modelsPath,'utf8'),saved);
});

test('Persistent command requires idle owned transport and keeps the usual thinking setting', async () => {
  const {registerPersistentCommand} = await import('../node_modules/@howaboua/pi-codex-provider/dist/persistent/command.js');
  const pi = eventApi(), branch = [], commands = new Map(), notices = [], registrations = [];
  let idle = true, owned = false, active = ['read'];
  Object.assign(pi, {on() {}, registerCommand:(name, command)=>commands.set(name,command),
    appendEntry:(customType,data)=>branch.push({type:'custom',customType,data}),
    getThinkingLevel:()=> 'high', setThinkingLevel:()=>assert.fail('must not rewrite usual thinking'),
    getActiveTools:()=>active, setActiveTools:names=>{active=names;}, getAllTools:()=>registrations,
    registerTool:tool=>registrations.push(tool), sendUserMessage:()=>assert.fail('no task text supplied')});
  const ctx = {model, hasUI:false, isIdle:()=>idle, sessionManager:{getBranch:()=>branch,getSessionId:()=> 'fixture'},ui:{notify:message=>notices.push(message)}};
  registerPersistentCommand(pi, {transport:{cancelCacheKeepalive(){}},projectContextMessages:()=>[]},()=>owned);
  const command = commands.get('persistent');
  await command.handler('on',ctx);
  assert.equal(branch.length,0);
  assert.match(notices.at(-1), /Select GPT/);
  owned=true; idle=false;
  await command.handler('on',ctx);
  assert.equal(branch.length,0);
  assert.match(notices.at(-1), /Stop the current turn/);
  idle=true;
  await command.handler('on',ctx);
  assert.equal(persistentSelected(ctx),true);
  assert.deepEqual(active,['read','sleep']);
  await command.handler('off',ctx);
  assert.equal(persistentSelected(ctx),false);
  assert.deepEqual(active,['read']);
});
