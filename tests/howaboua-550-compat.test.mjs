import assert from 'node:assert/strict';
import test from 'node:test';
import {mkdtemp,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {PsychoscriptCodeClient} from "@howaboua/pi-codex-conversion/dist/tools/psychoscript-mode/client.js";

test("Psychoscript retains confined state and enforces current tool admission",{timeout:60000},async()=>{
 const dir=await mkdtemp(join(tmpdir(),'pi-psycho-fixture-'));
 const client=new PsychoscriptCodeClient({maxHeapMiB:128,agentDir:dir,prepareToolInput:(_tool,input)=>input});
 let session='first',calls=0;
 const ctx={cwd:dir,extensionContext:{sessionManager:{getSessionId:()=>session,getBranch:()=>[]}}};
 const tool={name:'fixture',kind:'function',usage:'tools.fixture(input)',deferLoading:false,invoke:async input=>{calls++;return input;}};
 const execute=async(source,tools=[])=>{
  let result=await client.execute(source,ctx,undefined,tools);const items=[...result.contentItems];
  while(result.kind==='yielded'){result=await client.wait(result.cellId,1000,ctx);items.push(...result.contentItems);}
  return {...result,text:items.filter(x=>x.type==='input_text').map(x=>x.text).join('\n')};
 };
 const run=async(source,tools)=>{const result=await execute(source,tools);assert.equal(result.errorText,undefined);return result.text;};
 try{
  await run('let counter = 41;');assert.equal(await run('counter++; text(counter);'),'42');
  assert.equal(await run('text(typeof process); text(typeof fetch);'),'undefined\nundefined');
  assert.ok((await execute('require("node:fs");')).errorText, 'interpreter module resolution cannot load host modules');
  await run('var savedTool = tools.fixture; text(await savedTool({ok:true}));',[tool]);assert.equal(calls,1);
  assert.ok((await execute('await savedTool({});')).errorText);assert.equal(calls,1);
  ctx.preflight=async()=>{throw new Error('fixture denied');};
  assert.match((await execute('await tools.fixture({});',[tool])).errorText,/fixture denied/);assert.equal(calls,1);delete ctx.preflight;
  session='second';assert.equal(await run('text(typeof counter);'),'undefined');
 }finally{await client.shutdown();await rm(dir,{recursive:true,force:true});}
});
