// @vitest-environment node
import { Client } from "@modelcontextprotocol/sdk/client/index.js"
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js"
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js"
import { afterEach, beforeEach, describe, expect, test } from "vitest"
import { DataSource } from "../src/lib/data.ts"
import { initializeTools, toolNames } from "../src/tools/index.ts"
import { noFetch, refusedFetch, tempDir, writeDataDir } from "./fixtures.ts"

/** One call per tool, with arguments that exist in the fixture data. */
const CALLS: Record<string, Record<string, unknown>> = {
  list_components: {},
  get_component_props: { component: "button" },
  get_component_example: { component: "button" },
  get_theme: {},
  customize_theme: { category: "colors" },
  installation: { framework: "vite" },
  search_docs: { query: "button" },
  get_snippet: { name: "provider" },
}

async function connect(data: DataSource) {
  const server = new McpServer({ name: "iodis-ui", version: "test" })
  await initializeTools(server, data)
  const [clientTransport, serverTransport] =
    InMemoryTransport.createLinkedPair()
  await server.connect(serverTransport)
  const client = new Client({ name: "test", version: "1.0.0" })
  await client.connect(clientTransport)
  return client
}

function text(result: Awaited<ReturnType<Client["callTool"]>>): string {
  return (result.content as { type: string; text: string }[])
    .map((part) => part.text)
    .join("\n")
}

let dataDir: string
let cleanup: () => void

beforeEach(() => {
  const tmp = tempDir("tools")
  dataDir = tmp.dir
  cleanup = tmp.cleanup
  writeDataDir(dataDir)
})

afterEach(() => cleanup())

test("the call table covers every tool", () => {
  expect(Object.keys(CALLS).sort()).toEqual([...toolNames].sort())
  expect(toolNames).toHaveLength(8)
})

describe.each([
  ["no IODIS_DOCS_URL", undefined, noFetch],
  ["an unreachable IODIS_DOCS_URL", "http://127.0.0.1:1", refusedFetch],
] as const)("built-in data with %s", (_label, docsUrl, makeFetch) => {
  test("all 8 tools are listed and return data", async () => {
    const logs: string[] = []
    const client = await connect(
      new DataSource({
        dataDir,
        docsUrl,
        fetch: makeFetch().impl,
        log: (m) => logs.push(m),
      }),
    )

    const { tools } = await client.listTools()
    expect(tools.map((tool) => tool.name).sort()).toEqual([...toolNames].sort())

    // The component enums come from the built-in data
    const props = tools.find((tool) => tool.name === "get_component_props")
    expect(
      (props?.inputSchema.properties?.component as { enum: string[] }).enum,
    ).toEqual(["button", "stack", "hstack", "radio"])

    for (const [name, args] of Object.entries(CALLS)) {
      const result = await client.callTool({ name, arguments: args })
      expect(result.isError, `${name}: ${text(result)}`).toBeFalsy()
      expect(text(result).length, name).toBeGreaterThan(20)
    }

    const props_ = await client.callTool({
      name: "get_component_props",
      arguments: { component: "hstack" },
    })
    expect(JSON.parse(text(props_))).toMatchObject({ direction: ["row"] })

    const search = text(
      await client.callTool({
        name: "search_docs",
        arguments: CALLS.search_docs,
      }),
    )
    expect(search).toContain("Button (Component)")
    expect(search).toContain(
      docsUrl
        ? `URL: ${docsUrl}/docs/components/button`
        : "Path: /docs/components/button",
    )

    if (docsUrl) {
      expect(logs).toHaveLength(1)
      expect(logs[0]).toMatch(/does not respond.*Using the built-in data\.$/)
    } else {
      expect(logs).toEqual([])
    }
  })
})

test("get_snippet returns the snippet with the snippets it imports", async () => {
  const client = await connect(
    new DataSource({ dataDir, fetch: noFetch().impl }),
  )

  const { tools } = await client.listTools()
  const tool = tools.find((t) => t.name === "get_snippet")
  expect(
    (tool?.inputSchema.properties?.name as { enum: string[] }).enum,
  ).toEqual(["provider", "color-mode", "toaster"])
  expect(tool?.description).toMatch(/never write the Provider/)

  const provider = JSON.parse(
    text(
      await client.callTool({
        name: "get_snippet",
        arguments: { name: "provider" },
      }),
    ),
  )
  expect(provider.files.map((f: { path: string }) => f.path)).toEqual([
    "components/ui/provider.tsx",
    "components/ui/color-mode.tsx",
  ])
  expect(provider.files[0].content).toContain('from "./color-mode"')
  expect(provider.npmDependencies).toEqual(["next-themes", "react-icons"])
  expect(provider.install).toBe("npm i next-themes react-icons")
  expect(provider.cli).toBe("npx @iodis-ui/cli snippet add provider")

  const toaster = JSON.parse(
    text(
      await client.callTool({
        name: "get_snippet",
        arguments: { name: "toaster" },
      }),
    ),
  )
  // A relative file dependency (./color-mode) resolves as well
  expect(toaster.files.map((f: { path: string }) => f.path)).toEqual([
    "components/ui/toaster.tsx",
    "components/ui/color-mode.tsx",
  ])
  expect(toaster.usage).toMatch(/<Toaster \/>/)
})

test("an unknown snippet gives isError with the list of snippets", async () => {
  // Without the enum (no list at startup), the call reaches the data layer
  const server = new McpServer({ name: "iodis-ui", version: "test" })
  const { getSnippetTool } = await import("../src/tools/get-snippet.ts")
  const data = new DataSource({ dataDir, fetch: noFetch().impl })
  getSnippetTool.exec(server, {
    name: "get_snippet",
    description: "",
    ctx: { snippetList: [] },
    data,
  })
  const [clientTransport, serverTransport] =
    InMemoryTransport.createLinkedPair()
  await server.connect(serverTransport)
  const client = new Client({ name: "test", version: "1.0.0" })
  await client.connect(clientTransport)

  const result = await client.callTool({
    name: "get_snippet",
    arguments: { name: "dialog" },
  })
  expect(result.isError).toBe(true)
  expect(text(result)).toBe(
    'Failed to get the snippet dialog: IodisUI has no snippet "dialog". Snippets: provider, color-mode, toaster.',
  )
})

test("a component without data gives isError with a clear message", async () => {
  const client = await connect(
    new DataSource({ dataDir, fetch: noFetch().impl }),
  )
  const result = await client.callTool({
    name: "get_component_props",
    arguments: { component: "radio" },
  })
  expect(result.isError).toBe(true)
  expect(text(result)).toBe(
    'Failed to get component props for radio: IodisUI has no props for the component "radio".',
  )
})

test("without any data the server still starts and the tools report it", async () => {
  const logs: string[] = []
  const client = await connect(
    new DataSource({ dataDir: null, fetch: noFetch().impl }),
  )

  const { tools } = await client.listTools()
  expect(tools).toHaveLength(8)

  for (const name of [
    "list_components",
    "get_component_props",
    "get_component_example",
    "get_theme",
    "search_docs",
    "get_snippet",
  ]) {
    const result = await client.callTool({ name, arguments: CALLS[name] })
    expect(result.isError, name).toBe(true)
    expect(text(result)).toMatch(/no built-in data.*pnpm mcp build/s)
    expect(text(result)).not.toMatch(/\n\s+at /)
  }

  // The tools with their own content keep working
  for (const name of ["installation", "customize_theme"]) {
    const result = await client.callTool({ name, arguments: CALLS[name] })
    expect(result.isError, name).toBeFalsy()
  }
  expect(logs).toEqual([])
})
