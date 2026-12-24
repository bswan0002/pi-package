import assert from 'node:assert/strict';
import test from 'node:test';
import {spawnSync} from 'node:child_process';
import {readdir} from 'node:fs/promises';
import {createDeveloperMessageBroker} from '../node_modules/@howaboua/pi-codex-wire/dist/developer-delivery/broker.js';
import {restorePendingDeveloperMessages,PENDING_DEVELOPER_MESSAGE_TYPE} from '../node_modules/@howaboua/pi-codex-wire/dist/developer-delivery/journal.js';
import {CODEX_DEVELOPER_MESSAGE_TYPE} from '@howaboua/pi-codex-wire/developer-delivery';
import {createDefaultVoiceConfig} from '../node_modules/@howaboua/pi-live-voice/src/config/defaults.js';
import {LazyVoiceRuntime} from '../node_modules/@howaboua/pi-live-voice/src/lazy-runtime.js';
import {LocalNativeAudio} from '../node_modules/@howaboua/pi-live-voice/src/native-audio/local.js';

test('published Code Mode adapter imports directly in Node without Pi loader hooks',()=>{
 const child=spawnSync(process.execPath,['--input-type=module','-'],{encoding:'utf8',timeout:10000,input:`
 import assert from 'node:assert/strict';
 import {adaptToolForCodeMode} from '@howaboua/pi-codex-conversion/code-mode';
 const tool=adaptToolForCodeMode({name:'fixture',description:'synthetic',parameters:{type:'object',properties:{}},execute:async()=>({content:[{type:'text',text:'ok'}]})},{usage:'tools.fixture()'});
 assert.equal(tool.name,'fixture');
 assert.equal(await tool.invoke({}, {toolCallId:'fixture',executeTool:async()=>({result:{content:[{type:'text',text:'ok'}]},isError:false})},new AbortController().signal),'ok');
 `});
 assert.equal(child.status,0,child.stderr+child.stdout);
});

test('interrupted in-flight developer steer remains Pi-owned and is not requeued',()=>{
 const sent=[],entries=[],warnings=[];
 const pi={sendMessage:(message,options)=>sent.push({message,options}),appendEntry:(customType,data)=>entries.push({type:'custom',customType,data})};
 const ctx={isIdle:()=>false,sessionManager:{getSessionId:()=> 'fixture',getBranch:()=>entries},ui:{notify:message=>warnings.push(message)}};
 const broker=createDeveloperMessageBroker(pi,{isActive:()=>true,ownsRestore:()=>true,ownsDelivery:()=>true});
 broker.start({reason:'resume'},ctx);
 const request={protocol:1,content:'synthetic steer',options:{deliverAs:'steer'}};
 broker.deliver(request);assert.deepEqual(request.outcome,{ok:true});assert.equal(sent.length,1);
 broker.settle(ctx);assert.equal(sent.length,1);assert.equal(entries.length,0);
 assert.match(warnings.at(-1),/Could not confirm delivery/);
 broker.settle(ctx);broker.start({reason:'reload'},ctx);assert.equal(sent.length,1);
 broker.dispose();
});

test('durable pending developer messages deduplicate across interruption and reload',()=>{
 const message={customType:CODEX_DEVELOPER_MESSAGE_TYPE,content:'fixture',display:true,details:{protocol:1,id:'same-message'}};
 const data={protocol:1,sessionId:'fixture',message,queued:false};
 const entries=[{type:'custom',customType:PENDING_DEVELOPER_MESSAGE_TYPE,data},{type:'custom',customType:PENDING_DEVELOPER_MESSAGE_TYPE,data}];
 const sent=[];
 const pi={sendMessage:(m,o)=>sent.push({m,o}),appendEntry:(customType,data)=>entries.push({type:'custom',customType,data})};
 const ctx={sessionManager:{getSessionId:()=> 'fixture',getBranch:()=>entries},ui:{notify(){}}};
 restorePendingDeveloperMessages(pi,{reason:'resume'},ctx);assert.equal(sent.length,1);
 assert.deepEqual(sent[0].o,{deliverAs:'nextTurn',triggerTurn:false});
 restorePendingDeveloperMessages(pi,{reason:'reload'},ctx);assert.equal(sent.length,1);
 entries.push({type:'custom_message',...message});
 restorePendingDeveloperMessages(pi,{reason:'resume'},ctx);assert.equal(sent.length,1);
});

test('native audio is opt-in and cannot bypass host, TUI or busy-audio gates',async()=>{
 const config=createDefaultVoiceConfig();assert.deepEqual(config.nativeAudio,{enabled:false,sendOnFinish:false,liveDelegation:false,retentionDays:7});
 let capable=true,busy=false;
 const native={active:false,onControlsChange(){return()=>{};},cancel:async()=>{}};
 const legacy={isActive:()=>false,isBusy:()=>false,dispose:async()=>{}};
 const runtime=new LazyVoiceRuntime({pi:{events:{emit:(_name,request)=>{if(capable)request.accept();}}},getEffectiveConfig:()=>config,lan:{isAudioBusy:()=>busy}},native,()=>{});
 runtime.loadProvider=async()=>legacy;
 const ctx={mode:'tui'};
 assert.equal(await runtime.dictation(ctx),legacy);
 config.nativeAudio.enabled=true;
 assert.equal(await runtime.dictation(ctx),native);
 capable=false;assert.equal(await runtime.dictation(ctx),legacy);
 capable=true;assert.equal(await runtime.dictation({mode:'rpc'}),legacy);
 busy=true;await assert.rejects(runtime.dictation(ctx),/Stop browser audio/);
 native.active=true;assert.equal(await runtime.dictation(ctx),native);
 await assert.rejects(runtime.getRuntime('openai'),/Finish recording audio/);
 native.active=false;await runtime.dispose();
});

test('native audio button state reports pending stop and returns to idle without recording',async()=>{
 const audio=new LocalNativeAudio(()=>createDefaultVoiceConfig(),()=>assert.fail('must not send'));
 const observed=[];audio.onControlsChange(()=>observed.push(audio.dictationState));
 let finish;
 audio.ctx={ui:{setStatus(){}}};
 audio.recording=Promise.resolve({cancel:()=>new Promise(resolve=>{finish=resolve;})});
 assert.equal(audio.dictationState,'connecting');audio.ready=true;assert.equal(audio.dictationState,'listening');
 const stopped=audio.cancel();assert.equal(audio.dictationState,'transcribing');
 await new Promise(resolve=>setImmediate(resolve));finish();await stopped;
 assert.equal(audio.dictationState,'idle');assert.deepEqual(observed,['transcribing','idle']);
});

test('Live Voice installed runtime contains JavaScript rather than stale patched TypeScript',async()=>{
 const files=await readdir(new URL('../node_modules/@howaboua/pi-live-voice/src/',import.meta.url),{recursive:true});
 assert.ok(files.includes('register.js'));assert.ok(files.includes('lazy-runtime.js'));
 assert.deepEqual(files.filter(name=>name.endsWith('.ts')&&!name.endsWith('.d.ts')),[]);
});
