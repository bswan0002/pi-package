import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { createExecCommandTracker } from "@howaboua/pi-codex-conversion/dist/tools/exec/command-state.js";
import { createExecCommandTool } from "@howaboua/pi-codex-conversion/dist/tools/exec/command-tool.js";
import { createExecSessionManager } from "@howaboua/pi-codex-conversion/dist/tools/exec/session-manager.js";
import { createWriteStdinTool } from "@howaboua/pi-codex-conversion/dist/tools/exec/write-stdin-tool.js";
import { getBundledToolBinaryPath } from "@howaboua/pi-codex-conversion/dist/tools/native/binary.js";
import { runCustomTool } from "@howaboua/pi-codex-conversion/dist/tools/code-mode/custom-tool-runner.js";
import { TsNotebookClient } from "@howaboua/pi-codex-conversion/dist/tools/ts-mode/client.js";

// An outer Pi (or any parent shell) leaves its own session in the environment.
const PARENT_ENV = {
  PI_SESSION_ID: "parent-session",
  PI_SESSION_FILE: "/parent/session.jsonl",
};
const PRINT_SESSION = 'printf "%s|%s" "${PI_SESSION_ID-unset}" "${PI_SESSION_FILE-unset}"';

function sessionManager(id, file) {
  return { getSessionId: () => id, getSessionFile: () => file };
}

async function withExecTools(t, run) {
  const bridge = getBundledToolBinaryPath("exec_bridge");
  if (!bridge) return t.skip(`no exec bridge for ${process.platform}-${process.arch}`);
  const sessions = createExecSessionManager({
    env: { ...process.env, ...PARENT_ENV },
    bridgeBinaryPath: () => bridge,
  });
  const cwd = await mkdtemp(join(tmpdir(), "pi-exec-session-env-"));
  try {
    await run({
      exec: createExecCommandTool(createExecCommandTracker(), sessions, { customRendering: false }),
      writeStdin: createWriteStdinTool(sessions, { customRendering: false }),
      sessions,
      cwd,
    });
  } finally {
    await sessions.shutdown();
    await rm(cwd, { recursive: true, force: true });
  }
}

// An explicit non-login shell keeps Pi settings and shell profiles out of the test.
const execParams = (extra = {}) => ({ cmd: PRINT_SESSION, shell: "/bin/sh", login: false, ...extra });

test("exec_command replaces an inherited Pi session with the current one", async (t) => {
  await withExecTools(t, async ({ exec, cwd }) => {
    const ctx = { cwd, sessionManager: sessionManager("current-session", "/current/session.jsonl") };
    const result = await exec.execute("call-1", execParams(), undefined, undefined, ctx);
    assert.equal(result.details.exit_code, 0);
    assert.equal(result.details.output, "current-session|/current/session.jsonl");
  });
});

test("exec_command matches Pi's bash tool for an in-memory session: id only, no inherited file", async (t) => {
  await withExecTools(t, async ({ exec, cwd }) => {
    const ctx = { cwd, sessionManager: sessionManager("memory-session", undefined) };
    const result = await exec.execute("call-1", execParams(), undefined, undefined, ctx);
    assert.equal(result.details.output, "memory-session|unset");
  });
});

test("exec without a Pi session leaves both variables unset rather than inherited", async (t) => {
  await withExecTools(t, async ({ sessions, cwd }) => {
    const result = await sessions.exec({ cmd: PRINT_SESSION, shell: "/bin/sh", login: false }, cwd);
    assert.equal(result.output, "unset|unset");
  });
});

test("a TTY session read through write_stdin sees the current Pi session", async (t) => {
  await withExecTools(t, async ({ exec, writeStdin, cwd }) => {
    const ctx = { cwd, sessionManager: sessionManager("tty-session", "/tty/session.jsonl") };
    const started = await exec.execute(
      "call-1",
      execParams({ cmd: `read line; ${PRINT_SESSION}`, tty: true, yield_time_ms: 250 }),
      undefined,
      undefined,
      ctx,
    );
    assert.notEqual(started.details.session_id, undefined, "the TTY session stays open for input");
    let output = "";
    let result = await writeStdin.execute("call-2", { session_id: started.details.session_id, chars: "go\n", yield_time_ms: 2000 });
    output += result.details.output;
    const deadline = Date.now() + 10_000;
    while (result.details.exit_code === undefined && Date.now() < deadline) {
      result = await writeStdin.execute("call-3", { session_id: started.details.session_id, chars: "", yield_time_ms: 1000 });
      output += result.details.output;
    }
    assert.equal(result.details.exit_code, 0);
    assert.match(output, /tty-session\|\/tty\/session\.jsonl/);
    assert.doesNotMatch(output, /parent-session|\/parent\/session\.jsonl/);
  });
});

function withParentSessionEnv(t) {
  const previous = { PI_SESSION_ID: process.env.PI_SESSION_ID, PI_SESSION_FILE: process.env.PI_SESSION_FILE };
  Object.assign(process.env, PARENT_ENV);
  t.after(() => {
    for (const [key, value] of Object.entries(previous)) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
  });
}

test("Code-mode custom tool commands do not inherit an outer Pi session", async (t) => {
  withParentSessionEnv(t);
  // Consume stdin before exiting so the environment check cannot race the writer's EOF (EPIPE).
  const output = await runCustomTool(
    { name: "print_session", command: "/bin/sh", args: ["-c", `cat >/dev/null; ${PRINT_SESSION}`], input: "stdin" },
    "",
    tmpdir(),
  );
  assert.equal(output, "unset|unset");
});

test("TS Notebook workers do not inherit an outer Pi session", async (t) => {
  withParentSessionEnv(t);
  const dir = await mkdtemp(join(tmpdir(), "pi-ts-session-env-"));
  const client = new TsNotebookClient({ agentDir: dir, maxHeapMiB: 256, prepareToolInput: (_tool, input) => input });
  const ctx = { cwd: dir, extensionContext: { sessionManager: { getSessionId: () => "ts-session", getBranch: () => [] } } };
  try {
    let result = await client.execute(
      'import { execFileSync } from "node:child_process";\n' +
        `text(execFileSync("/bin/sh", ["-c", ${JSON.stringify(PRINT_SESSION)}], { encoding: "utf8" }));`,
      ctx,
    );
    const items = [...result.contentItems];
    const deadline = Date.now() + 120_000;
    while (result.kind === "yielded") {
      assert.ok(Date.now() < deadline, "TS execution timed out");
      result = await client.wait(result.cellId, 1000, ctx);
      items.push(...result.contentItems);
    }
    assert.equal(result.errorText, undefined);
    const text = items.filter((item) => item.type === "input_text").map((item) => item.text).join("\n");
    assert.equal(text, "unset|unset");
  } finally {
    await client.shutdown();
    await rm(dir, { recursive: true, force: true });
  }
});
