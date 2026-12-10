// @vitest-environment node
import {
  existsSync,
  readFileSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from "node:fs"
import { join } from "node:path"
import { afterEach, beforeEach, describe, expect, test } from "vitest"
import { searchFuseOptions } from "../../www/lib/search-data.ts"
import { EmbedDataError, OLD_BRAND, embedData } from "../scripts/embed-data.ts"
import { DataSource } from "../src/lib/data.ts"
import { noFetch, tempDir, writeJson } from "./fixtures.ts"

let root: string
let wwwDir: string
let outDir: string
let cleanup: () => void

function writeWww() {
  writeJson(wwwDir, "public/r/types/index.json", {
    components: ["button", "hstack"],
    charts: ["bar-chart"],
  })
  writeJson(wwwDir, "public/r/types/button.json", { size: ["sm"] })
  writeJson(wwwDir, "public/r/types/stack.json", { direction: ["row"] })
  writeJson(wwwDir, "public/r/examples/button.json", {
    name: "button",
    examples: [],
  })
  writeJson(wwwDir, "public/r/theme/index.json", [{ key: "colors" }])
  writeJson(wwwDir, "public/r/theme/tokens.json", ["colors"])
  writeJson(wwwDir, "public/r/theme/layer-styles.json", ["not embedded"])
  writeJson(wwwDir, ".velite/docs.json", [
    {
      title: "Button",
      slug: "docs/components/button",
      description: "Used to trigger an action",
      category: "docs/components",
      content: "<p>large content that is not embedded</p>",
    },
    {
      title: "Charts",
      slug: "docs/charts/overview",
      description: "Charts overview",
      category: "docs/charts",
    },
    {
      title: "Installation",
      slug: "docs/get-started/installation",
      description: "How to install",
      category: "docs/get-started",
    },
    {
      title: "A guide",
      slug: "guides/a-guide",
      description: "Not in the docs search",
      category: "guides",
    },
  ])
}

beforeEach(() => {
  const tmp = tempDir("embed")
  root = tmp.dir
  cleanup = tmp.cleanup
  wwwDir = join(root, "apps", "www")
  outDir = join(root, "apps", "mcp", "data")
  writeWww()
})

afterEach(() => cleanup())

const read = (path: string) =>
  JSON.parse(readFileSync(join(outDir, path), "utf-8"))

test("embeds types, examples, theme and the search index", async () => {
  const result = await embedData({ wwwDir, outDir })

  expect(result).toMatchObject({
    components: 2,
    charts: 1,
    types: 2,
    examples: 1,
    searchItems: 3,
  })
  expect(readdirSync(join(outDir, "types")).sort()).toEqual([
    "button.json",
    "index.json",
    "stack.json",
  ])
  expect(readdirSync(join(outDir, "theme")).sort()).toEqual([
    "index.json",
    "tokens.json",
  ])
  expect(read("manifest.json")).toMatchObject({ formatVersion: 1, types: 2 })

  // Same index and options as the docs site search
  const search = read("search.json")
  expect(search.fuseOptions).toEqual(searchFuseOptions)
  expect(search.items).toEqual([
    {
      label: "Installation",
      value: "docs/get-started/installation",
      description: "How to install",
      category: "Get started",
    },
    {
      label: "Button",
      value: "docs/components/button",
      description: "Used to trigger an action",
      category: "Component",
    },
    {
      label: "Get Started",
      value: "docs/charts/overview",
      description: "Charts overview",
      category: "Charts",
    },
  ])
  expect(existsSync(`${outDir}.tmp`)).toBe(false)

  // The output is what the data layer reads
  const data = new DataSource({ dataDir: outDir, fetch: noFetch().impl })
  expect(await data.componentProps("hstack")).toEqual({ direction: ["row"] })
  expect((await data.search("install"))[0].slug).toBe(
    "/docs/get-started/installation",
  )
})

describe("fails with a clear message and keeps the previous data", () => {
  beforeEach(async () => {
    await embedData({ wwwDir, outDir })
  })

  test("when generated data is missing", async () => {
    rmSync(join(wwwDir, ".velite"), { recursive: true })

    const error = await embedData({ wwwDir, outDir }).catch((e) => e)
    expect(error).toBeInstanceOf(EmbedDataError)
    expect(error.message).toContain("apps/www/.velite/docs.json")
    expect(error.message).toContain("pnpm www build")
    expect(read("manifest.json").types).toBe(2)
  })

  test("when the data mentions the old brand name", async () => {
    writeJson(wwwDir, "public/r/examples/button.json", {
      name: "button",
      examples: [
        { content: `import { Button } from "@${OLD_BRAND}-ui/react"` },
      ],
    })

    const error = await embedData({ wwwDir, outDir }).catch((e) => e)
    expect(error).toBeInstanceOf(EmbedDataError)
    expect(error.message).toContain(
      `mentions "${OLD_BRAND}":\n  - examples/button.json`,
    )
    expect(read("examples/button.json").examples).toEqual([])
  })

  test("when the data contains carriage returns (CRLF sources)", async () => {
    writeJson(wwwDir, "public/r/examples/button.json", {
      name: "button",
      examples: [
        { content: "export const Demo = () => {\r\n  return null\r\n}" },
      ],
    })

    const error = await embedData({ wwwDir, outDir }).catch((e) => e)
    expect(error).toBeInstanceOf(EmbedDataError)
    expect(error.message).toContain(
      "contains carriage returns (\\r, CRLF line endings):\n  - examples/button.json",
    )
    expect(read("examples/button.json").examples).toEqual([])
  })

  test("a backslash followed by r in code is not a carriage return", async () => {
    writeJson(wwwDir, "public/r/examples/button.json", {
      name: "button",
      examples: [{ content: "const lines = text.split(/\\r?\\n/)" }],
    })

    await embedData({ wwwDir, outDir })
    expect(read("examples/button.json").examples[0].content).toBe(
      "const lines = text.split(/\\r?\\n/)",
    )
  })

  test("when a file is not valid JSON", async () => {
    writeFileSync(join(wwwDir, "public/r/types/button.json"), "{ broken")

    await expect(embedData({ wwwDir, outDir })).rejects.toThrow(
      /apps\/www\/public\/r\/types\/button\.json is not valid JSON/,
    )
    expect(read("types/button.json")).toEqual({ size: ["sm"] })
  })
})
