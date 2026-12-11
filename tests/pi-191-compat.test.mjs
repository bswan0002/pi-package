import assert from 'node:assert/strict';
import test from 'node:test';
import { StdioTransport } from '@earendil-works/pi-mcp';

// Synthetic wrapper/child only: no configured MCP server, network or credentials.
test('MCP close reaches its deadline when an escaped child keeps output pipes open', {skip: process.platform === 'win32', timeout: 10000}, async () => {
  const source = `
    const {spawn} = require('node:child_process');
    const child = spawn(process.execPath, ['-e', 'setTimeout(() => {}, 5000)'], {
      detached: true, stdio: ['ignore', 1, 2]
    });
    child.unref();
    process.stdout.write(JSON.stringify({jsonrpc:'2.0', method:'ready', params:{pid:child.pid}})+'\\n');
    process.stdin.resume();
    process.stdin.on('end', () => process.exit(0));
  `;
  const transport = new StdioTransport({command: process.execPath, args: ['-e', source], inheritEnv: false, closeTimeoutMs: 100});
  let escapedPid, closes = 0;
  transport.onClose(() => closes++);
  const ready = new Promise(resolve => transport.onMessage(message => {escapedPid = message.params.pid; resolve();}));
  await transport.start();
  try {
    await ready;
    const start = performance.now();
    await transport.close();
    assert.ok(performance.now() - start < 2000, 'must not wait for escaped child to exit');
    assert.equal(closes, 1);
    await transport.close();
    assert.equal(closes, 1, 'repeat close remains idempotent');
    await assert.rejects(transport.send({jsonrpc:'2.0', method:'after-close'}));
  } finally {
    if (escapedPid) { try { process.kill(escapedPid, 'SIGKILL'); } catch {} }
    await transport.close();
  }
});
