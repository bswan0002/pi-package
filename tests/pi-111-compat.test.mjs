import assert from 'node:assert/strict';
import test from 'node:test';
import {mkdtemp,rm,writeFile,readFile,mkdir} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createReadTool,createWriteTool} from '@earendil-works/pi-coding-agent';
import {runToolCall} from '@earendil-works/pi-agent-core';
import {InMemoryModelsStore} from '@earendil-works/pi-ai';
import {ModelRuntime} from '../node_modules/@earendil-works/pi-coding-agent/dist/core/model-runtime.js';
import {AuthStorage} from '../node_modules/@earendil-works/pi-coding-agent/dist/core/auth-storage.js';

test('file tools preserve leading @ and Unicode spaces without choosing a different file',async t=>{
 const dir=await mkdtemp(join(tmpdir(),'pi-path-fixture-'));t.after(()=>rm(dir,{recursive:true,force:true}));
 await mkdir(join(dir,'@types'));await mkdir(join(dir,'types'));
 await writeFile(join(dir,'types','fixture.txt'),'must remain unchanged');
 const writer=createWriteTool(dir),reader=createReadTool(dir);
 for(const path of ['@types/fixture.txt','会議　メモ.txt']){
  await writer.execute('write',{path,content:'synthetic exact path'},new AbortController().signal);
  const result=await reader.execute('read',{path},new AbortController().signal);
  assert.match(result.content.filter(x=>x.type==='text').map(x=>x.text).join(''),/synthetic exact path/);
  assert.equal(await readFile(join(dir,path),'utf8'),'synthetic exact path');
 }
 assert.equal(await readFile(join(dir,'types','fixture.txt'),'utf8'),'must remain unchanged');
});

test('missing-tool guidance changes errors without admitting hidden or denied tools',async()=>{
 let calls=0;const tool={name:'fixture',description:'synthetic',parameters:{type:'object'},execute:async()=>{calls++;return {content:[]};}};
 const opts={tools:[],context:{messages:[],tools:[]},assistantMessage:{role:'assistant',content:[]},missingToolError:call=>`Use code for ${call.name}`};
 const call={type:'toolCall',id:'fixture',name:'fixture',arguments:{}};
 const missing=await runToolCall(call,opts);assert.equal(missing.isError,true);assert.match(missing.result.content[0].text,/Use code for fixture/);assert.equal(calls,0);
 const denied=await runToolCall(call,{...opts,tools:[tool],beforeToolCall:()=>({block:true,reason:'explicit denial'})});
 assert.equal(denied.isError,true);assert.equal(calls,0);
});

test('typed model catalogs preserve explicit routing and reject cross-type APIs without auth or network',async t=>{
 const dir=await mkdtemp(join(tmpdir(),'pi-model-fixture-'));t.after(()=>rm(dir,{recursive:true,force:true}));
 const modelsPath=join(dir,'models.json');
 const saved=JSON.stringify({providers:{fixture:{baseUrl:'https://fixture.invalid/v1',models:[
  {id:'same',api:'openai-completions',name:'Explicit chat',contextWindow:4096,maxTokens:512},
  {id:'same',type:'classifier',api:'typesafe-system-one',contextWindow:4096},
  {id:'image',type:'image',api:'openai-images',contextWindow:4096}
 ]}}});await writeFile(modelsPath,saved);
 const runtime=await ModelRuntime.create({credentials:AuthStorage.inMemory(),modelsStore:new InMemoryModelsStore(),modelsPath,allowModelNetwork:false,refreshOnCreate:false});t.after(()=>runtime.dispose());
 assert.equal(runtime.getModel('fixture','same').name,'Explicit chat');
 assert.equal(runtime.getModelOfType('classifier','fixture','same').api,'typesafe-system-one');
 assert.equal(runtime.getModelOfType('image','fixture','image').api,'openai-images');
 assert.equal(runtime.getProviderAuthStatus('fixture').configured,false);
 assert.equal(await readFile(modelsPath,'utf8'),saved);
 await runtime.dispose();await runtime.dispose();
 await writeFile(modelsPath,JSON.stringify({providers:{fixture:{models:[{id:'bad',type:'classifier',api:'openai-completions',contextWindow:1000}]}}}));
 const invalid=await ModelRuntime.create({credentials:AuthStorage.inMemory(),modelsStore:new InMemoryModelsStore(),modelsPath,allowModelNetwork:false,refreshOnCreate:false});t.after(()=>invalid.dispose());
 assert.match(invalid.getError(),/chat API/);assert.equal(invalid.getModelOfType('classifier','fixture','bad'),undefined);
});

test('provider recommendations stay inside the available catalog and explicit scope wins',async()=>{
 const {findProviderDefault,findInitialModel}=await import('../node_modules/@earendil-works/pi-coding-agent/dist/core/model-resolver.js');
 const available={id:'allowed',provider:'fixture',api:'openai-completions'};
 const runtime={getProvider:()=>({getDefaultModelId:()=> 'restricted'})};
 assert.equal(findProviderDefault(runtime,'fixture',[available]),undefined);
 const result=await findInitialModel({scopedModels:[{model:available,thinkingLevel:'low'}],isContinuing:false,modelRuntime:runtime});
 assert.equal(result.model,available);assert.equal(result.thinkingLevel,'low');
});
