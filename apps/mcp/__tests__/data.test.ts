// @vitest-environment node
import { mkdirSync, writeFileSync } from "node:fs"
import { join } from "node:path"
import { pathToFileURL } from "node:url"
import { afterEach, beforeEach, describe, expect, test } from "vitest"
import { readDocsUrl } from "../src/lib/config.ts"
import { DataError, DataSource, findDataDir } from "../src/lib/data.ts"
import {
  fakeFetch,
  noFetch,
  refusedFetch,
  remoteSite,
  tempDir,
  writeDataDir,
} from "./fixtures.ts"

const SITE = "http://docs.example.test"

let dataDir: string
let cleanup: () => void

beforeEach(() => {
  const tmp = tempDir("data")
  dataDir = tmp.dir
  cleanup = tmp.cleanup
  writeDataDir(dataDir)
})

afterEach(() => cleanup())

describe("built-in data only (no IODIS_DOCS_URL)", () => {
  function source() {
    const fetch = noFetch()
    const logs: string[] = []
    const data = new DataSource({
      dataDir,
      fetch: fetch.impl,
      log: (m) => logs.push(m),
    })
    return { data, fetch, logs }
  }

  test("serves every kind of data without the network", async () => {
    const { data, fetch, logs } = source()

    expect(await data.allComponentNames()).toEqual([
      "button",
      "stack",
      "hstack",
      "radio",
      "bar-chart",
    ])
    expect(await data.regularComponentNames()).toEqual([
      "button",
      "stack",
      "hstack",
      "radio",
    ])
    expect(await data.componentProps("button")).toMatchObject({
      source: "embedded",
    })
    expect(await data.componentExample("button")).toMatchObject({
      name: "button",
      examples: [{ name: "button-basic" }],
    })
    expect(await data.theme()).toEqual([{ key: "colors", source: "embedded" }])
    expect(await data.tokenCategories()).toEqual(["colors", "spacing"])

    expect(fetch.calls).toEqual([])
    expect(logs).toEqual([])
  })

  test("hstack and vstack props come from stack, like on the docs site", async () => {
    const { data } = source()
    expect(await data.componentProps("hstack")).toEqual(
      await data.componentProps("stack"),
    )
    expect(await data.componentProps("vstack")).toMatchObject({
      direction: ["row"],
    })
  })

  test("search uses the embedded index; results have a path, no URL", async () => {
    const { data } = source()
    const results = await data.search("button")
    expect(results[0]).toEqual({
      label: "Button",
      slug: "/docs/components/button",
      url: undefined,
      description: "Used to trigger an action",
      category: "Component",
    })
    expect(await data.search("zzzzzz")).toEqual([])
  })

  test("missing items and invalid names give a clear DataError", async () => {
    const { data } = source()
    await expect(data.componentProps("radio")).rejects.toThrow(
      new DataError('IodisUI has no props for the component "radio".'),
    )
    await expect(data.componentExample("radio")).rejects.toBeInstanceOf(
      DataError,
    )
    await expect(data.componentProps("../manifest")).rejects.toThrow(
      /not a valid component name/,
    )
  })

  test("describe() names the built-in data", () => {
    const { data } = source()
    expect(data.describe()).toMatch(
      /^Using the data built into the package \(4 components, 1 charts, 3 snippets, generated 2026-12-10\)/,
    )
  })
})

describe("working IODIS_DOCS_URL", () => {
  test("reads from the docs site first", async () => {
    const fetch = fakeFetch(remoteSite(), SITE)
    const logs: string[] = []
    const data = new DataSource({
      dataDir,
      docsUrl: SITE,
      fetch: fetch.impl,
      log: (m) => logs.push(m),
    })

    expect(await data.allComponentNames()).toEqual(["button", "remote-only"])
    expect(await data.componentProps("button")).toEqual({ source: "remote" })
    expect(await data.componentExample("button")).toEqual({
      name: "button",
      source: "remote",
    })
    expect(await data.theme()).toEqual([{ key: "colors", source: "remote" }])
    expect(await data.tokenCategories()).toEqual(["colors", "remote-tokens"])
    expect((await data.search("button"))[0].url).toBe(
      "https://docs.example.test/docs/components/button",
    )

    expect(fetch.calls).toContain("/api/types")
    expect(logs).toEqual([])
    expect(data.describe()).toMatch(/^Reading data from the docs site at/)
  })

  test("an item the site does not have comes from the built-in data", async () => {
    const fetch = fakeFetch(remoteSite(), SITE)
    const logs: string[] = []
    const data = new DataSource({
      dataDir,
      docsUrl: SITE,
      fetch: fetch.impl,
      log: (m) => logs.push(m),
    })

    expect(await data.componentProps("stack")).toMatchObject({
      source: "embedded",
    })
    expect(logs).toEqual([
      `The docs site at ${SITE} returned HTTP 404 for /api/types/stack. Using the built-in data.`,
    ])
  })
})

describe("unreachable IODIS_DOCS_URL", () => {
  test("falls back to the built-in data and reports it once", async () => {
    const fetch = refusedFetch()
    const logs: string[] = []
    let now = 1_000
    const data = new DataSource({
      dataDir,
      docsUrl: "http://127.0.0.1:1",
      fetch: fetch.impl,
      log: (m) => logs.push(m),
      retryAfterMs: 60_000,
      now: () => now,
    })

    // Several requests at once, like the tools at startup
    const [all, regular, tokens] = await Promise.all([
      data.allComponentNames(),
      data.regularComponentNames(),
      data.tokenCategories(),
    ])
    expect(all).toContain("bar-chart")
    expect(regular).toContain("button")
    expect(tokens).toEqual(["colors", "spacing"])

    expect(logs).toEqual([
      "The docs site at http://127.0.0.1:1 (IODIS_DOCS_URL) does not respond: fetch failed (ECONNREFUSED). Using the built-in data.",
    ])
    expect(logs.join("\n")).not.toMatch(/\n\s+at /)

    // While the site is down it is not asked again
    const callsAfterStartup = fetch.calls.length
    expect(await data.componentProps("button")).toMatchObject({
      source: "embedded",
    })
    expect(fetch.calls.length).toBe(callsAfterStartup)

    // Search keeps working; links point at the configured site
    expect((await data.search("button"))[0]).toMatchObject({
      slug: "/docs/components/button",
      url: "http://127.0.0.1:1/docs/components/button",
    })

    // After the retry delay it is asked again
    now += 60_001
    await data.theme()
    expect(fetch.calls.length).toBe(callsAfterStartup + 1)
    expect(logs).toHaveLength(1)
  })

  test("reports when the site responds again", async () => {
    let up = false
    const site = fakeFetch(remoteSite(), SITE)
    const down = refusedFetch()
    const logs: string[] = []
    let now = 0
    const data = new DataSource({
      dataDir,
      docsUrl: SITE,
      fetch: ((input: string) =>
        up ? site.impl(input) : down.impl(input)) as typeof fetch,
      log: (m) => logs.push(m),
      now: () => now,
    })

    expect(await data.theme()).toEqual([{ key: "colors", source: "embedded" }])
    up = true
    now += 60_001
    expect(await data.theme()).toEqual([{ key: "colors", source: "remote" }])
    expect(logs[1]).toBe(`The docs site at ${SITE} responds again.`)
  })

  test("a timeout is reported as such", async () => {
    const logs: string[] = []
    const data = new DataSource({
      dataDir,
      docsUrl: SITE,
      timeoutMs: 20,
      fetch: ((_input: string, init?: RequestInit) =>
        new Promise((_resolve, reject) => {
          init?.signal?.addEventListener("abort", () =>
            reject(init.signal?.reason),
          )
        })) as typeof fetch,
      log: (m) => logs.push(m),
    })

    expect(await data.tokenCategories()).toEqual(["colors", "spacing"])
    expect(logs[0]).toMatch(/does not respond: no response \(timeout\)/)
  })
})

describe("no built-in data", () => {
  test("without IODIS_DOCS_URL every call gives a clear DataError", async () => {
    const data = new DataSource({ dataDir: null, fetch: noFetch().impl })
    await expect(data.componentList()).rejects.toThrow(
      /no built-in data.*pnpm mcp build/s,
    )
    await expect(data.search("button")).rejects.toBeInstanceOf(DataError)
    expect(data.describe()).toMatch(
      /no built-in data and IODIS_DOCS_URL is not set/,
    )
  })

  test("with an unreachable site the error names the site", async () => {
    const data = new DataSource({
      dataDir: null,
      docsUrl: "http://127.0.0.1:1",
      fetch: refusedFetch().impl,
    })
    await expect(data.theme()).rejects.toThrow(
      /docs site at http:\/\/127.0.0.1:1 could not provide it: fetch failed \(ECONNREFUSED\)/,
    )
  })
})

describe("readDocsUrl", () => {
  test("is optional", () => {
    expect(readDocsUrl({})).toEqual({})
    expect(readDocsUrl({ IODIS_DOCS_URL: "  " })).toEqual({})
  })

  test("drops the trailing slash", () => {
    expect(readDocsUrl({ IODIS_DOCS_URL: "http://localhost:3000/" })).toEqual({
      docsUrl: "http://localhost:3000",
    })
  })

  test("an invalid value is ignored with a warning, never thrown", () => {
    for (const value of ["not a url", "ftp://example.test"]) {
      const config = readDocsUrl({ IODIS_DOCS_URL: value })
      expect(config.docsUrl).toBeUndefined()
      expect(config.warning).toMatch(/not a valid http\(s\) URL.*built into/)
    }
  })
})

describe("findDataDir", () => {
  test("finds data/ next to dist/ and next to src/lib/", () => {
    const { dir, cleanup: done } = tempDir("find")
    try {
      mkdirSync(join(dir, "pkg", "data"), { recursive: true })
      mkdirSync(join(dir, "pkg", "dist"), { recursive: true })
      mkdirSync(join(dir, "pkg", "src", "lib"), { recursive: true })
      writeFileSync(join(dir, "pkg", "data", "manifest.json"), "{}")

      const expected = join(dir, "pkg", "data")
      const fromDist = pathToFileURL(join(dir, "pkg", "dist", "stdio.js")).href
      const fromSrc = pathToFileURL(
        join(dir, "pkg", "src", "lib", "data.ts"),
      ).href
      expect(findDataDir(fromDist)?.replace(/[\\/]$/, "")).toBe(expected)
      expect(findDataDir(fromSrc)?.replace(/[\\/]$/, "")).toBe(expected)
      expect(
        findDataDir(pathToFileURL(join(dir, "other", "x.js")).href),
      ).toBeNull()
    } finally {
      done()
    }
  })
})
