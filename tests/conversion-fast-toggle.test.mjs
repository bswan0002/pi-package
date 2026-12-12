import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import test from "node:test";
import { SessionManager } from "@earendil-works/pi-coding-agent";
import { getProjectProviderConfigPath, getProviderConfigPath } from "../node_modules/@howaboua/pi-codex-provider/dist/adapter/activation/config-store.js";

test("Fast follows the session across TUI and headless requests without changing preferences", async t => {
  const cwd = await mkdtemp(join(tmpdir(), "pi-fast-toggle-"));
  t.after(() => rm(cwd, { recursive: true, force: true }));
  const global = getProviderConfigPath(cwd);
  const folder = getProjectProviderConfigPath(cwd);
  const saved = JSON.stringify({ openai: { fast: { astra: true, sol: true }, daybreak: true }, ui: { statusLine: false } });
  const local = JSON.stringify({ openai: { fast: { sol: "ultrafast" } } });
  await mkdir(dirname(folder), { recursive: true });
  await writeFile(global, saved);
  await writeFile(folder, local);

  function run(file, initial, steps, pin) {
    const env = { ...process.env, PI_CODING_AGENT_DIR: cwd, PI_CODEX_FAST: pin, PI_CODEX_FAST_DEFAULT: initial };
    return execFileSync(process.execPath, ["tests/fixtures/fast-session.mjs", file, ...steps], {
      encoding: "utf8", env, timeout: 30_000,
    }).trim();
  }

  const a = run("new", "0", ["off", "toggle", "priority", "model:gpt-6.1-sol", "off", "model:gpt-6.3-astra", "priority"]);
  run(a, "0", ["priority"]);
  const fork = SessionManager.forkFrom(a, cwd, cwd);
  run(fork.getSessionFile(), "0", ["off"]);
  run(a, "0", ["priority"]);
  const b = run("new", "0", ["off"]);
  run(a, "0", ["priority", "toggle", "off"]);
  run(a, "0", ["off"]);
  run(b, "0", ["off"]);

  const c = run("new", undefined, ["priority", "toggle", "off", "model:vendor/gpt-6.1-sol", "ultrafast",
    "toggle", "off", "toggle", "priority", "model:gpt-reserve", "off", "toggle", "model:gpt-6-luna", "priority"]);
  run(c, undefined, ["off", "daybreak", "model:gpt-6.1-sol", "priority"]);
  run(c, "0", ["model:gpt-7-terra-preview", "off", "toggle", "priority", "model:gpt-5", "off",
    "toggle", "priority", "model:gpt-6.3-astra", "off"]);
  run("new", undefined, ["priority"]);
  run("new", "invalid", ["priority", "model:gpt-6.1-sol", "ultrafast"]);
  run("new", " ULTRAFAST ", ["priority", "model:gpt-6.1-sol", "ultrafast", "toggle", "off", "toggle", "priority"]);
  for (const pin of ["1", "true", " ULTRAFAST "]) {
    const tier = pin.trim().toLowerCase() === "ultrafast" ? "ultrafast" : "priority";
    run(c, "0", ["priority", "pinned", "model:gpt-6.1-sol", tier], pin);
  }
  for (const pin of ["0", "false"])
    run(c, "true", ["off", "model:gpt-6.1-sol", "off", "pinned"], pin);
  run(b, "false", ["busy", "toggle", "off", "toggle", "off", "toggle", "off", "idle", "priority"]);
  assert.equal(await readFile(global, "utf8"), saved);
  assert.equal(await readFile(folder, "utf8"), local);
});
