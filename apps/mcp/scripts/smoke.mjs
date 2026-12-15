/**
 * Smoke test of the built MCP server (`dist/stdio.js`) with a real MCP client
 * over stdio. Run `pnpm mcp build` first.
 *
 *   pnpm mcp smoke                                # cases 1 and 2
 *   pnpm mcp smoke -- --site http://localhost:3000   # also case 3
 *   pnpm mcp smoke -- --out result.json           # also write the results
 *   pnpm mcp smoke -- --server <path>/dist/stdio.js  # another build, e.g. an
 *                                                   # installed tarball
 *   pnpm mcp smoke -- --mcp-json <project>/.mcp.json # only case 4
 *
 * 1. offline:     no IODIS_DOCS_URL, network blocked in the server process
 * 2. unreachable: IODIS_DOCS_URL points at a closed local port
 * 3. site:        IODIS_DOCS_URL points at a running docs site, through a
 *                 counting proxy that shows the data came from the site
 *
 * 4. configured: the "iodis-ui" server of a project's .mcp.json (as written by
 *                `iodis ai add`), started with its own command in the project
 *                folder; no other case runs
 *
 * Each case: `tools/list` has the 8 tools and every tool returns data, with
 * no stack trace on stderr.
 */
import { Client } from "@modelcontextprotocol/sdk/client/index.js"
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js"
import { readFileSync, writeFileSync } from "node:fs"
import http from "node:http"
import { dirname, join, resolve } from "node:path"
import { fileURLToPath, pathToFileURL } from "node:url"
import { parseArgs } from "node:util"

const here = dirname(fileURLToPath(import.meta.url))
const noNetwork = pathToFileURL(join(here, "no-network.mjs")).href
const OLD_BRAND = new RegExp(["cha", "kra"].join(""), "i")

const { values: args } = parseArgs({
  // pnpm passes the "--" of `pnpm mcp smoke -- --site ...` through
  args: process.argv.slice(2).filter((arg) => arg !== "--"),
  options: {
    site: { type: "string" },
    out: { type: "string" },
    server: { type: "string" },
    "mcp-json": { type: "string" },
  },
})

const serverPath = resolve(args.server ?? join(here, "..", "dist", "stdio.js"))

const TOOLS = [
  "customize_theme",
  "get_component_example",
  "get_component_props",
  "get_snippet",
  "get_theme",
  "installation",
  "list_components",
  "search_docs",
]

/** Calls with a check of the returned text. */
const CALLS = [
  ["list_components", {}, (t) => JSON.parse(t).length > 100],
  [
    "get_component_props",
    { component: "button" },
    (t) => Object.keys(JSON.parse(t)).length > 0,
  ],
  [
    "get_component_props",
    { component: "hstack" },
    (t) => Object.keys(JSON.parse(t)).length > 0,
  ],
  [
    "get_component_example",
    { component: "button" },
    (t) => {
      // The examples, and the props of every part (with variant values)
      const json = JSON.parse(t)
      return (
        json.examples.length > 0 &&
        json.props?.Button?.some((p) => p.startsWith("variant: ")) &&
        typeof json.propsNote === "string"
      )
    },
  ],
  // Linked names (apps/www/utils/component-data-links.ts)
  [
    "get_component_props",
    { component: "radio" },
    (t) => "Root" in JSON.parse(t),
  ],
  [
    "get_component_example",
    { component: "radio-group" },
    (t) => JSON.parse(t).examples.length > 0,
  ],
  // Setup snippets: the provider brings color-mode and its packages
  [
    "get_snippet",
    { name: "provider" },
    (t) => {
      const json = JSON.parse(t)
      return (
        Object.keys(json)[0] === "cli" &&
        json.cli === "npx @iodis-ui/cli snippet add provider" &&
        /without any change/.test(json.instructions) &&
        json.files.every((f) => f.lines === f.content.split("\n").length - 1) &&
        json.files.some((f) => f.path.endsWith("color-mode.tsx")) &&
        json.npmDependencies.includes("next-themes") &&
        json.files.every((f) => !f.content.includes("compositions/ui"))
      )
    },
  ],
  [
    "get_snippet",
    { name: "toaster" },
    (t) => JSON.parse(t).files[0].content.includes("createToaster"),
  ],
  ["get_theme", {}, (t) => t.includes("semanticTokens")],
  [
    "customize_theme",
    { category: "colors" },
    (t) => t.includes("defineConfig"),
  ],
  ["installation", { framework: "vite" }, (t) => t.includes("@iodis-ui/react")],
  ["search_docs", { query: "button" }, (t) => /^Found \d+ result/.test(t)],
]

function freePort() {
  return new Promise((resolve) => {
    const server = http.createServer()
    server.listen(0, "127.0.0.1", () => {
      const { port } = server.address()
      server.close(() => resolve(port))
    })
  })
}

function startProxy(target) {
  const base = new URL(target)
  const requests = []
  const server = http.createServer((req, res) => {
    const entry = { path: req.url, status: 0 }
    requests.push(entry)
    const upstream = http.request(
      new URL(req.url, base),
      { method: req.method, headers: { ...req.headers, host: base.host } },
      (response) => {
        entry.status = response.statusCode
        res.writeHead(response.statusCode, response.headers)
        response.pipe(res)
      },
    )
    upstream.on("error", (error) => {
      entry.status = 502
      res.writeHead(502).end(String(error))
    })
    req.pipe(upstream)
  })
  return new Promise((resolve) => {
    server.listen(0, "127.0.0.1", () => {
      const { port } = server.address()
      resolve({ url: `http://127.0.0.1:${port}`, requests, server })
    })
  })
}

async function runCase({
  name,
  docsUrl,
  offline,
  expectStderr,
  rejectStderr,
  command,
}) {
  const failures = []
  const env = {
    ...command?.env,
    ...(docsUrl ? { IODIS_DOCS_URL: docsUrl } : {}),
  }
  // The client passes only a safe default environment (PATH, HOME, ...) plus
  // `env`, so IODIS_DOCS_URL of the calling shell does not leak in
  const transport = new StdioClientTransport({
    command: command?.command ?? process.execPath,
    args:
      command?.args ??
      (offline ? ["--import", noNetwork, serverPath] : [serverPath]),
    cwd: command?.cwd,
    env,
    stderr: "pipe",
  })
  let stderr = ""
  transport.stderr?.on("data", (chunk) => (stderr += chunk))

  const client = new Client({ name: "iodis-smoke", version: "1.0.0" })
  const calls = []
  try {
    await client.connect(transport)
    const { tools } = await client.listTools()
    const names = tools.map((tool) => tool.name).sort()
    if (JSON.stringify(names) !== JSON.stringify(TOOLS)) {
      failures.push(`tools/list: ${names.join(", ")}`)
    }

    for (const [tool, toolArgs, check] of CALLS) {
      const result = await client.callTool({ name: tool, arguments: toolArgs })
      const text = result.content.map((part) => part.text ?? "").join("\n")
      const last = result.content.at(-1)?.text ?? ""
      let ok = !result.isError
      try {
        ok = ok && check(tool === "get_theme" ? last : result.content[0].text)
      } catch {
        ok = false
      }
      if (OLD_BRAND.test(text)) {
        ok = false
        failures.push(`${tool}: the old brand name in the result`)
      }
      if (!ok)
        failures.push(
          `${tool} ${JSON.stringify(toolArgs)}: ${text.slice(0, 200)}`,
        )
      calls.push({
        tool,
        args: toolArgs,
        ok,
        isError: !!result.isError,
        chars: text.length,
      })
    }
  } catch (error) {
    failures.push(`client: ${error instanceof Error ? error.message : error}`)
  } finally {
    await client.close().catch(() => {})
  }

  if (/^\s+at .+:\d+:\d+\)?$/m.test(stderr))
    failures.push("stack trace on stderr")
  if (stderr.includes("[no-network]"))
    failures.push("the server used the network")
  for (const text of expectStderr) {
    if (!stderr.includes(text)) failures.push(`stderr has no "${text}"`)
  }
  for (const text of rejectStderr ?? []) {
    if (stderr.includes(text)) failures.push(`stderr has "${text}"`)
  }

  return {
    name,
    docsUrl,
    offline,
    ok: failures.length === 0,
    failures,
    calls,
    stderr: stderr.trim().split("\n"),
  }
}

const results = []

if (args["mcp-json"]) {
  const file = resolve(args["mcp-json"])
  const server = JSON.parse(readFileSync(file, "utf8")).mcpServers?.["iodis-ui"]
  if (!server?.command) {
    console.error(`${file} has no "iodis-ui" server with a command`)
    process.exit(1)
  }
  results.push(
    await runCase({
      name: `configured in ${file}: ${[server.command, ...(server.args ?? [])].join(" ")}`,
      command: { ...server, cwd: dirname(file) },
      expectStderr: ["Using the data built into the package"],
    }),
  )
} else {
  results.push(
    await runCase({
      name: "offline (no IODIS_DOCS_URL, no network)",
      offline: true,
      expectStderr: ["Using the data built into the package"],
    }),
  )

  // A port that was free a moment ago: nothing listens there
  const closedUrl = `http://127.0.0.1:${await freePort()}`
  results.push(
    await runCase({
      name: "unreachable IODIS_DOCS_URL",
      docsUrl: closedUrl,
      expectStderr: [
        `The docs site at ${closedUrl} (IODIS_DOCS_URL) does not respond: fetch failed (ECONNREFUSED). Using the built-in data.`,
      ],
    }),
  )

  if (args.site) {
    const proxy = await startProxy(args.site)
    const result = await runCase({
      name: `docs site ${args.site}`,
      docsUrl: proxy.url,
      expectStderr: ["Reading data from the docs site"],
      rejectStderr: ["(IODIS_DOCS_URL) does not respond", "returned HTTP"],
    })
    proxy.server.close()
    const paths = proxy.requests.map((r) => r.path)
    for (const path of [
      "/api/types",
      "/api/types/button",
      "/api/types/hstack",
      "/r/examples/button.json",
      "/api/theme",
      "/api/theme/tokens",
      "/api/search?query=button",
      "/compositions/index.json",
      "/compositions/provider.json",
    ]) {
      if (!paths.includes(path))
        result.failures.push(`the site was not asked for ${path}`)
    }
    const bad = proxy.requests.filter((r) => r.status !== 200)
    if (bad.length) result.failures.push(`site errors: ${JSON.stringify(bad)}`)
    result.siteRequests = proxy.requests
    result.ok = result.failures.length === 0
    results.push(result)
  }
}

for (const result of results) {
  console.log(`${result.ok ? "PASS" : "FAIL"}  ${result.name}`)
  for (const call of result.calls) {
    console.log(
      `      ${call.ok ? "ok  " : "FAIL"} ${call.tool} ${JSON.stringify(call.args)} (${call.chars} chars)`,
    )
  }
  if (result.siteRequests) {
    console.log(
      `      site requests: ${result.siteRequests.length}, all 200: ${result.siteRequests.every((r) => r.status === 200)}`,
    )
  }
  for (const line of result.stderr) console.log(`      stderr: ${line}`)
  for (const failure of result.failures) console.log(`      ! ${failure}`)
}

if (args.out) writeFileSync(args.out, JSON.stringify(results, null, 2))
process.exit(results.every((result) => result.ok) ? 0 : 1)
