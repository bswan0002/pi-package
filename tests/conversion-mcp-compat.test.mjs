import assert from "node:assert/strict";
import test from "node:test";
import { createPiCodeModeBridge } from "@howaboua/pi-codex-conversion/dist/adapter/code-mode/pi-tools.js";

test("bundled conversion preserves MCP namespace guidance and missing-tool recovery", async () => {
  const name = "mcp__example__lookup";
  const namespace = { name: "mcp__example", description: "Read the project guide before querying." };
  const bridge = createPiCodeModeBridge({ getAllTools: () => [{ name, sourceInfo: { path: "builtin:mcp" } }] });
  const loadout = { declared: [], callable: [{ name, description: "Look up a record", parameters: { type: "object" } }],
    getNamespace: () => namespace, getExposure: () => "deferred" };
  assert.deepEqual(bridge.prepareLoadout(loadout), { hiddenDeclarations: [name] });
  const [tool] = bridge.getTools();
  assert.deepEqual(tool.namespace, namespace);
  assert.equal(tool.deferLoading, true);
  assert.equal(tool.discovery, "server");
  assert.equal(tool.discoverWhenDeferred, false, "individual MCP members are discovered via their server binding");
  let captured;
  await assert.rejects(tool.invoke({}, {
    executeTool: async () => ({ isError: true, result: { content: [{ type: "text", text: `Tool ${name} not found` }] } }),
    captureResult: (result) => { captured = result; },
  }), /MCP namespace "mcp__example".*start a new exec cell/);
  assert.match(captured.content[0].text, /MCP namespace/);
  const payload = { isError: true, content: [{ type: "text", text: "Server-specific error" }] };
  assert.equal(await tool.invoke({}, {
    executeTool: async () => ({ isError: true, result: { content: payload.content, structuredContent: payload } }),
  }), payload, "server errors retain their structured result contract");
  assert.deepEqual(bridge.prepareLoadout({ ...loadout, getExposure: () => "direct" }),
    { hiddenDeclarations: [name] }, "bridged MCP calls stay in Code/Notebook even when Pi exposure is direct");
});

test("automatic extension imports preserve Pi admission, execution, and result contracts", async () => {
  const parameters = { type: "object", properties: { value: { type: "string" } } };
  const definitions = [
    { name: "ordinary", description: "Ordinary extension", parameters },
    { name: "structured", description: "Structured extension", parameters, outputSchema: { type: "object" } },
    { name: "not_callable", parameters },
    { name: "codemode", parameters },
    { name: "exec", parameters },
    { name: "tool_search", parameters, sourceInfo: { path: "builtin:tool-search" } },
  ];
  const bridge = createPiCodeModeBridge({ getAllTools: () => definitions });
  const changes = bridge.prepareLoadout({ declared: [], getExposure: () => "direct",
    callable: definitions.filter(t => t.name !== "not_callable"),
    getNamespace: () => undefined,
  });
  assert.deepEqual(changes.hiddenDeclarations, ["ordinary", "structured"]);
  const [ordinary, structured] = bridge.getTools();
  assert.equal(ordinary.executionPipeline, "pi");
  assert.deepEqual(ordinary.inputSchema, parameters);
  assert.deepEqual(bridge.getTools(["ordinary"]).map(t => t.name), ["structured"]);
  const signal = new AbortController().signal;
  const onUpdate = () => {};
  let captured;
  const result = { content: [{ type: "text", text: "done" }], details: { untouched: true } };
  const context = {
    onUpdate,
    executeTool: async (name, input, options) => {
      assert.equal(name, "ordinary");
      assert.deepEqual(input, { value: "hello" });
      assert.equal(options.signal, signal);
      assert.equal(options.onUpdate, onUpdate);
      return { isError: false, result };
    },
    captureResult: value => { captured = value; },
  };
  assert.equal(await ordinary.invoke({ value: "hello" }, context, signal), "done");
  assert.equal(captured, result);
  await assert.rejects(() => ordinary.invoke({}, {}, signal), /Pi nested tool executor is unavailable/);
  await assert.rejects(() => ordinary.invoke({}, {
    executeTool: async () => ({ isError: true, result: { content: [{ type: "text", text: "Permission denied" }] } }),
  }, signal), /Permission denied/);
  const payload = { error: "structured error" };
  assert.equal(await structured.invoke({}, {
    executeTool: async () => ({ isError: true, result: { content: [], structuredContent: payload } }),
  }, signal), payload);
  const content = [{ type: "image", data: "fixture", mimeType: "image/png" }];
  assert.deepEqual(await ordinary.invoke({}, {
    executeTool: async () => ({ isError: false, result: { content } }),
  }, signal), { content });
  bridge.prepareLoadout({ declared: [], getExposure: () => "direct", callable: [], getNamespace: () => undefined });
  assert.deepEqual(bridge.getTools(), [], "removed callable tools cannot survive a loadout refresh");
});


test("Pi 1.2 MCP structured results preserve arrays, scalars and null", async () => {
  const name = "mcp__example__lookup";
  const bridge = createPiCodeModeBridge({ getAllTools: () => [{ name, sourceInfo: { path: "builtin:mcp" } }] });
  bridge.prepareLoadout({ declared: [], getExposure: () => "direct", callable: [{ name, parameters: { type: "object" } }], getNamespace: () => ({ name: "mcp__example" }) });
  const [tool] = bridge.getTools();
  for (const structuredContent of [null, [1, { id: 2 }], "value", 42, false]) {
    assert.deepEqual(await tool.invoke({}, {
      executeTool: async () => ({ isError: false, result: { content: [{ type: "text", text: "fallback" }], structuredContent } }),
    }), structuredContent);
  }
});


test("Code omitted arguments normalize only when the tool schema permits an empty object", async () => {
  const definitions = [
    { name: "optional", parameters: { type: "object", properties: {} } },
    { name: "nullable", parameters: { anyOf: [{ type: "null" }, { type: "object" }] } },
    { name: "required", parameters: { type: "object", required: ["value"], properties: { value: { type: "string" } } } },
  ];
  const bridge = createPiCodeModeBridge({ getAllTools: () => definitions });
  bridge.prepareLoadout({ callable: definitions, declared: definitions, getExposure: () => "direct", getNamespace: () => undefined });
  const [optional, nullable, required] = bridge.getTools();
  let received;
  const context = { executeTool: async (_name, input) => {
    received = input;
    return { isError: false, result: { content: [] } };
  } };
  for (const input of [undefined, null]) {
    await optional.invoke(input, context);
    assert.deepEqual(received, {});
  }
  await nullable.invoke(null, context);
  assert.equal(received, null, "schema-valid null must survive");
  await required.invoke(null, context);
  assert.equal(received, null, "invalid required input stays available for Pi validation");
});

test("deferred native and MCP tools remain discoverable before declaration", () => {
  const definitions = [
    { name: "deferred", parameters: { type: "object" } },
    { name: "mcp__example__lookup", parameters: { type: "object" }, sourceInfo: { path: "builtin:mcp" } },
  ];
  const bridge = createPiCodeModeBridge({ getAllTools: () => definitions });
  const loadout = { callable: definitions, declared: [], getExposure: () => "deferred", getNamespace: () => undefined };
  bridge.prepareLoadout(loadout);
  assert.deepEqual(bridge.getTools().map(tool => tool.discoverWhenDeferred), [true, false]);
  bridge.prepareLoadout({ ...loadout, declared: [definitions[0]] });
  assert.deepEqual(bridge.getTools().map(tool => tool.discoverWhenDeferred), [true, false]);
});

test("grouped MCP server discovery exposes only admitted members and keeps Pi denial authoritative", async () => {
  const { groupMcpServerTools } = await import("@howaboua/pi-codex-conversion/dist/tools/code-mode/mcp-server-tools.js");
  const names = ["mcp__fixture__read", "mcp__fixture__write"];
  const definitions = names.map(name => ({name, parameters: {type: "object"}, sourceInfo: {path: "builtin:mcp"}}));
  const bridge = createPiCodeModeBridge({getAllTools: () => definitions});
  bridge.prepareLoadout({callable: [definitions[0]], declared: [], getExposure: () => "deferred",
    getNamespace: () => ({name: "mcp__fixture", instructions: "Fixture server guidance"})});
  const [server] = groupMcpServerTools(bridge.getTools());
  assert.equal(server.name, "mcp__fixture");
  const discovery = await server.invoke({}, {});
  assert.deepEqual(discovery.tools.map(tool => tool.tool), ["read"]);
  assert.equal(discovery.instructions, "Fixture server guidance");
  await assert.rejects(server.invoke({tool: "write", args: {}}, {}), /Unknown MCP tool/);
  let called = 0;
  await assert.rejects(server.invoke({tool: "read", args: {id: "fixture"}}, {
    executeTool: async (name, input) => {called++; assert.equal(name, names[0]); assert.deepEqual(input, {id: "fixture"}); throw new Error("fixture permission denied");},
  }), /permission denied/);
  assert.equal(called, 1);
});
