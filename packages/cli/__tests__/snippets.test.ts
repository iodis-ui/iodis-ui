// @vitest-environment node
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs"
import { tmpdir } from "node:os"
import { join, resolve } from "node:path"
import { fileURLToPath, pathToFileURL } from "node:url"
import { afterEach, beforeEach, describe, expect, test } from "vitest"
import { EmbedSnippetsError, embedSnippets } from "../scripts/embed-snippets.ts"
import { ConfigError } from "../src/utils/config"
import {
  SnippetSource,
  findSnippetDir,
  readRegistryUrl,
} from "../src/utils/snippets"

const registryDir = resolve(
  fileURLToPath(
    new URL("../../../apps/www/public/compositions", import.meta.url),
  ),
)

function composition(
  id: string,
  content: string,
  fileDependencies: string[] = [],
) {
  return {
    type: "composition",
    id,
    file: { name: `${id}.tsx`, content },
    component: id,
    npmDependencies: id === "color-mode" ? ["next-themes"] : [],
    fileDependencies,
  }
}

function writeRegistry(dir: string, items = defaultItems()) {
  mkdirSync(dir, { recursive: true })
  writeFileSync(
    join(dir, "index.json"),
    JSON.stringify(
      items.map(({ file, ...rest }) => ({ ...rest, file: file.name })),
    ),
  )
  for (const item of items) {
    writeFileSync(join(dir, `${item.id}.json`), JSON.stringify(item))
  }
}

const defaultItems = () => [
  composition(
    "provider",
    'import { ColorModeProvider } from "./color-mode"\n',
    ["compositions/ui/color-mode"],
  ),
  composition("color-mode", "export function ColorModeProvider() {}\n"),
]

const noFetch = (() => {
  throw new Error("network access is not allowed in this test")
}) as unknown as typeof fetch

let root: string
let dataDir: string

beforeEach(async () => {
  root = mkdtempSync(join(tmpdir(), "iodis-cli-snippets-"))
  dataDir = join(root, "data", "snippets")
  writeRegistry(join(root, "registry"))
  await embedSnippets({ srcDir: join(root, "registry"), outDir: dataDir })
})

afterEach(() => rmSync(root, { recursive: true, force: true }))

describe("built-in snippets (no REGISTRY_URL)", () => {
  test("list and get read the built-in data, without network", async () => {
    const logs: string[] = []
    const source = new SnippetSource({
      dataDir,
      fetch: noFetch,
      log: (m) => logs.push(m),
    })

    expect((await source.list()).map((item) => item.id)).toEqual([
      "provider",
      "color-mode",
    ])
    expect((await source.get("provider")).file.name).toBe("provider.tsx")
    // A file dependency as the index names it
    expect((await source.get("./color-mode")).id).toBe("color-mode")

    expect(logs).toHaveLength(1)
    expect(logs[0]).toMatch(
      /^Using the snippets built into the CLI \(2 snippets, generated \d{4}-\d{2}-\d{2}\)/,
    )
  })

  test("an unknown snippet gives a clear error", async () => {
    const source = new SnippetSource({ dataDir, fetch: noFetch })
    await expect(source.get("dialog")).rejects.toThrow(
      'IodisUI has no snippet "dialog". Run "npx @iodis-ui/cli snippet list" to see the snippets.',
    )
    await expect(source.get("../manifest")).rejects.toThrow(
      /not a valid snippet name/,
    )
  })

  test("without built-in data and without REGISTRY_URL: ConfigError", async () => {
    const source = new SnippetSource({ dataDir: null, fetch: noFetch })
    const error = await source.list().catch((e) => e)
    expect(error).toBeInstanceOf(ConfigError)
    expect(error.message).toMatch(
      /no built-in snippets.*REGISTRY_URL is not set/s,
    )
  })
})

describe("REGISTRY_URL", () => {
  const URL_ = "http://registry.test"

  test("the registry is read first", async () => {
    const calls: string[] = []
    const fetch = (async (input: string) => {
      calls.push(input)
      return Response.json([
        { ...composition("remote-only", ""), file: "remote-only.tsx" },
      ])
    }) as unknown as typeof globalThis.fetch
    const source = new SnippetSource({ dataDir, registryUrl: URL_, fetch })

    expect((await source.list()).map((item) => item.id)).toEqual([
      "remote-only",
    ])
    expect(calls).toEqual([`${URL_}/compositions/index.json`])
  })

  test("an unreachable registry: one warning, then the built-in snippets", async () => {
    let calls = 0
    const fetch = (async () => {
      calls++
      throw new TypeError("fetch failed", {
        cause: Object.assign(new Error("refused"), { code: "ECONNREFUSED" }),
      })
    }) as unknown as typeof globalThis.fetch
    const warnings: string[] = []
    const source = new SnippetSource({
      dataDir,
      registryUrl: URL_,
      fetch,
      warn: (m) => warnings.push(m),
    })

    expect((await source.list()).length).toBe(2)
    expect((await source.get("provider")).id).toBe("provider")
    expect(calls).toBe(1)
    expect(warnings).toEqual([
      `The registry at ${URL_} (REGISTRY_URL) does not respond: fetch failed (ECONNREFUSED). Using the built-in snippets.`,
    ])
  })

  test("a registry without the snippet (404): the built-in one", async () => {
    const fetch = (async () =>
      new Response("not found", {
        status: 404,
      })) as unknown as typeof globalThis.fetch
    const warnings: string[] = []
    const source = new SnippetSource({
      dataDir,
      registryUrl: URL_,
      fetch,
      warn: (m) => warnings.push(m),
    })
    expect((await source.get("color-mode")).id).toBe("color-mode")
    expect(warnings).toEqual([
      `The registry at ${URL_} returned HTTP 404 for /compositions/color-mode.json. Using the built-in snippets.`,
    ])
  })

  test("the address is optional, an invalid one is ignored with a warning", () => {
    expect(readRegistryUrl({})).toEqual({})
    expect(readRegistryUrl({ REGISTRY_URL: "http://localhost:3000/" })).toEqual(
      { registryUrl: "http://localhost:3000" },
    )
    expect(readRegistryUrl({ REGISTRY_URL: "not a url" }).warning).toMatch(
      /not a valid http\(s\) URL.*built-in snippets/,
    )
  })
})

describe("embedSnippets", () => {
  test("writes the index, every snippet and a manifest", () => {
    expect(
      JSON.parse(readFileSync(join(dataDir, "manifest.json"), "utf-8")),
    ).toMatchObject({ snippets: 2 })
    expect(existsSync(join(dataDir, "color-mode.json"))).toBe(true)
    expect(existsSync(`${dataDir}.tmp`)).toBe(false)
  })

  test("refuses snippets that import from the repository path, keeps the old data", async () => {
    writeRegistry(join(root, "registry"), [
      composition(
        "provider",
        'import { X } from "compositions/ui/color-mode"\n',
      ),
    ])
    const error = await embedSnippets({
      srcDir: join(root, "registry"),
      outDir: dataDir,
    }).catch((e) => e)
    expect(error).toBeInstanceOf(EmbedSnippetsError)
    expect(error.message).toContain(
      'provider: the code imports from "compositions/ui"',
    )
    expect(existsSync(join(dataDir, "color-mode.json"))).toBe(true)
  })

  test("refuses carriage returns and unknown file dependencies", async () => {
    writeRegistry(join(root, "registry"), [
      composition("provider", "a\r\nb\n", ["compositions/ui/missing"]),
    ])
    const error = await embedSnippets({
      srcDir: join(root, "registry"),
      outDir: dataDir,
    }).catch((e) => e)
    expect(error.message).toContain("provider: carriage returns (CRLF)")
    expect(error.message).toContain(
      'provider: unknown file dependency "compositions/ui/missing"',
    )
  })

  test("the registry of the docs site embeds, with the setup snippets", async () => {
    const outDir = join(root, "real")
    const result = await embedSnippets({ srcDir: registryDir, outDir })
    expect(result.snippets).toBeGreaterThan(50)

    const source = new SnippetSource({ dataDir: outDir, fetch: noFetch })
    for (const id of ["provider", "color-mode", "toaster", "tooltip"]) {
      expect((await source.get(id)).file.content.length, id).toBeGreaterThan(
        100,
      )
    }
  })
})

test("findSnippetDir looks next to the sources and the build", () => {
  const pkg = join(root, "pkg")
  writeRegistry(join(pkg, "data", "snippets"))
  const fromSrc = pathToFileURL(join(pkg, "src", "utils", "snippets.ts"))
  const fromDist = pathToFileURL(
    join(pkg, "dist", "esm", "utils", "snippets.js"),
  )
  const expected = join(pkg, "data", "snippets")
  expect(findSnippetDir(fromSrc.href)?.replace(/[\\/]$/, "")).toBe(expected)
  expect(findSnippetDir(fromDist.href)?.replace(/[\\/]$/, "")).toBe(expected)
  expect(
    findSnippetDir(
      pathToFileURL(join(root, "a", "b", "c", "src", "utils", "x.ts")).href,
    ),
  ).toBe(null)
})
