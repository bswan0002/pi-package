import assert from "node:assert/strict";
import childProcess from "node:child_process";
import { EventEmitter } from "node:events";
import { createRequire, syncBuiltinESMExports } from "node:module";
import { PassThrough } from "node:stream";
import test from "node:test";
import { createLocalShellOperations } from "../node_modules/@earendil-works/pi-coding-agent/dist/core/tools/bash.js";

test("Pi's package manager resolves the patched semver range parser", () => {
  const fromPi = createRequire(new URL(
    "../node_modules/@earendil-works/pi-coding-agent/dist/core/package-manager.js", import.meta.url,
  ));
  const semver = fromPi("semver");
  assert.ok(semver.gte(fromPi("semver/package.json").version, "7.8.6"));
  assert.ok(semver.satisfies("1.12.0", ">= 1.12.0 < 2.0.0"));
});

test("shell timeout includes setup after spawn when output outlives the shell", async t => {
  let now = 0;
  t.mock.method(performance, "now", () => now);
  const child = Object.assign(new EventEmitter(), {
    stdin: new PassThrough(), stdout: new PassThrough(), stderr: new PassThrough(),
  });
  child.stdin.on("data", () => { now += 200; });
  const spawn = t.mock.method(childProcess, "spawn", () => {
    queueMicrotask(() => child.emit("exit", 3));
    return child;
  });
  syncBuiltinESMExports();
  t.after(() => {
    spawn.mock.restore();
    syncBuiltinESMExports();
  });
  const shell = createLocalShellOperations("fixture", () => ({
    shell: "fixture", args: [], commandTransport: "stdin",
  }));
  // The 200 ms setup consumes all but 10 ms of the deadline. The inherited
  // pipes remain open until Pi's 100 ms post-exit grace period expires.
  await assert.rejects(shell.exec("exit 3", process.cwd(), {
    timeout: 0.21, onData() {}, env: {},
  }), { message: "timeout:0.21", shellExit: { exitCode: 3, afterSeconds: 0.2 } });
});
