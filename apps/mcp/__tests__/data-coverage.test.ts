// @vitest-environment node
/**
 * Every entry of the component index must have props and examples, in the
 * generated docs data that the docs site serves and the MCP server embeds
 * (`apps/www/public/r`). The data is read through the data layer of the MCP
 * server, so this is what `get_component_props` and `get_component_example`
 * return.
 *
 * When this fails: generate the missing data (see the message), link the
 * entry to the data of another name in `apps/www/utils/component-data-links.ts`,
 * or write the missing examples in `apps/compositions/src/examples`.
 */
import { readFileSync, readdirSync } from "node:fs"
import { join, resolve } from "node:path"
import { fileURLToPath } from "node:url"
import { describe, expect, test } from "vitest"
import {
  examplesLinks,
  propsLinks,
  withoutProps,
} from "../../www/utils/component-data-links.ts"
import {
  DataSource,
  type SnippetFile,
  type SnippetIndexEntry,
} from "../src/lib/data.ts"
import { SETUP_SNIPPETS, resolveSnippet } from "../src/tools/get-snippet.ts"

const wwwDir = resolve(fileURLToPath(new URL("../../www/", import.meta.url)))
const generatedDir = join(wwwDir, "public", "r")

const data = new DataSource({ dataDir: generatedDir })

const REGENERATE =
  "Regenerate with `pnpm www generate:types` and `pnpm www generate:examples`, or link the entry in apps/www/utils/component-data-links.ts."

/** Names for which `check` throws or returns `false`, with the reason. */
async function failing(
  names: string[],
  check: (name: string) => Promise<string | undefined>,
): Promise<string[]> {
  const results = await Promise.all(
    names.map(async (name) => {
      try {
        const problem = await check(name)
        return problem ? `${name}: ${problem}` : undefined
      } catch (error) {
        return `${name}: ${error instanceof Error ? error.message : error}`
      }
    }),
  )
  return results.filter((result): result is string => Boolean(result))
}

function countProps(json: unknown): number {
  if (!json || typeof json !== "object") return 0
  return Object.values(json as Record<string, { props?: object }>).reduce(
    (sum, part) => sum + Object.keys(part?.props ?? {}).length,
    0,
  )
}

const RECHARTS_CHART =
  /<(?:Line|Bar|Area|Pie|Radar|RadialBar|Composed|Scatter|Funnel)Chart\b/g

/** The opening tags of the Recharts charts in some code, attributes included. */
function chartTags(code: string): string[] {
  const tags: string[] = []
  for (const match of code.matchAll(RECHARTS_CHART)) {
    let depth = 0
    for (let i = match.index; i < code.length; i++) {
      const char = code[i]
      if (char === "{") depth++
      else if (char === "}") depth--
      else if (char === ">" && depth === 0) {
        tags.push(code.slice(match.index, i + 1))
        break
      }
    }
  }
  return tags
}

const list = await data.componentList()

describe("generated docs data (apps/www/public/r)", () => {
  test("the index lists components and charts", () => {
    expect(list.components.length).toBeGreaterThan(100)
    expect(list.charts.length).toBeGreaterThan(0)
  })

  test("every component of the index has props", async () => {
    const missing = await failing(list.components, async (name) => {
      const props = await data.componentProps(name)
      return countProps(props) > 0 ? undefined : "the props file is empty"
    })
    expect(missing, `Components without props. ${REGENERATE}`).toEqual([])
  })

  test("charts have no props on purpose (documented exception)", () => {
    expect(withoutProps.charts.length).toBeGreaterThan(0)
    const chartProps = list.charts.filter((chart) =>
      readdirSync(join(generatedDir, "types")).includes(`${chart}.json`),
    )
    // If chart props are generated one day, remove the exception
    expect(chartProps).toEqual([])
  })

  test("every component and chart of the index has examples", async () => {
    const missing = await failing(
      [...list.components, ...list.charts],
      async (name) => {
        const json = (await data.componentExample(name)) as {
          examples?: unknown[]
        }
        return json.examples?.length ? undefined : "no examples in the file"
      },
    )
    expect(missing, `Index entries without examples. ${REGENERATE}`).toEqual([])
  })

  test("linked entries are in the index and have the data of their source", async () => {
    const all = new Set([...list.components, ...list.charts])
    for (const [name, link] of Object.entries(propsLinks)) {
      expect(all.has(name), `props link ${name}`).toBe(true)
      expect(await data.componentProps(name)).toEqual(
        await data.componentProps(link.from),
      )
    }
    for (const [name, link] of Object.entries(examplesLinks)) {
      expect(all.has(name), `examples link ${name}`).toBe(true)
      const json = (await data.componentExample(name)) as {
        note?: string
        examples: { name: string }[]
      }
      expect(json.note).toBe(link.note)
      for (const example of json.examples) {
        expect(example.name.startsWith(`${link.from}-`)).toBe(true)
      }
    }
  })

  const allExamples = () =>
    readdirSync(join(generatedDir, "examples"))
      .filter((file) => file.endsWith(".json") && file !== "index.json")
      .flatMap((file) => {
        const json = JSON.parse(
          readFileSync(join(generatedDir, "examples", file), "utf-8"),
        ) as {
          examples: {
            name: string
            content: string
            importPath?: string
            importPaths: string[]
          }[]
        }
        return json.examples
      })

  test("every Recharts chart of the examples has a size", () => {
    // Without `responsive` (or width and height, or a ResponsiveContainer)
    // Recharts draws nothing and reports no error. The skills copy these
    // examples (skills/scripts/examples.ts), so this covers them too.
    const unsized: string[] = []
    for (const example of allExamples()) {
      for (const tag of chartTags(example.content)) {
        const sized =
          /\bresponsive\b/.test(tag) ||
          (/\bwidth=/.test(tag) && /\bheight=/.test(tag)) ||
          example.content.includes("<ResponsiveContainer")
        if (!sized) unsized.push(`${example.name}: ${tag.split("\n")[0]}`)
      }
    }
    expect(
      unsized,
      "Charts without a size: add `responsive` in apps/compositions/src/examples and regenerate with `pnpm www generate:examples`.",
    ).toEqual([])
  })

  test("the main import of an example is one of its imports", () => {
    // `importPath` used to be made up from the name (`import { BarChart }
    // from "@iodis-ui/react"`, which does not exist)
    const wrong = allExamples()
      .filter((e) => e.importPath && !e.importPaths.includes(e.importPath))
      .map((e) => `${e.name}: ${e.importPath}`)
    expect(wrong).toEqual([])
  })

  test("every props table of the docs finds its props", () => {
    const contentDir = join(wwwDir, "content", "docs")
    const files = readdirSync(contentDir, { recursive: true, encoding: "utf8" })
      .filter((file) => file.endsWith(".mdx"))
      .map((file) => join(contentDir, file))

    const tag = /<PropTable\s+component="([^"]+)"(?:\s+part="([^"]+)")?/g
    const missing: string[] = []

    for (const file of files) {
      const content = readFileSync(file, "utf-8")
      for (const [, component, part] of content.matchAll(tag)) {
        // Same lookup as utils/get-component-props.ts of the docs site
        const name = component.replace(/([a-z0-9])([A-Z])/g, "$1-$2")
        const typesFile = join(
          generatedDir,
          "types",
          `${name.toLowerCase()}.json`,
        )
        let types: Record<string, { props?: object }>
        try {
          types = JSON.parse(readFileSync(typesFile, "utf-8"))
        } catch {
          missing.push(`${component}: no ${name.toLowerCase()}.json`)
          continue
        }
        if (part && !types[part]?.props) {
          missing.push(`${component}: no part "${part}"`)
        }
      }
    }

    expect(missing, `Props tables without props. ${REGENERATE}`).toEqual([])
  })
})

describe("generated snippets (apps/www/public/compositions)", () => {
  // The same files the docs site serves as the snippet registry, the MCP
  // server embeds (get_snippet) and the CLI embeds (snippet add)
  const snippetsDir = join(wwwDir, "public", "compositions")
  const readSnippetJson = <T>(name: string): T =>
    JSON.parse(readFileSync(join(snippetsDir, `${name}.json`), "utf-8"))
  const snippets = {
    snippetList: async () => readSnippetJson<SnippetIndexEntry[]>("index"),
    snippet: async (id: string) => readSnippetJson<SnippetFile>(id),
  } as unknown as DataSource
  const index = readSnippetJson<SnippetIndexEntry[]>("index")

  test("the setup snippets are in the registry", () => {
    const ids = index.map((entry) => entry.id)
    expect(SETUP_SNIPPETS.filter((id) => !ids.includes(id))).toEqual([])
  })

  test("every snippet resolves with its file dependencies and relative imports", async () => {
    const problems = await failing(
      index.map((entry) => entry.id),
      async (id) => {
        // The registry file itself, as the CLI and the docs site serve it
        if (
          readSnippetJson<SnippetFile>(id).file.content.includes(
            "compositions/ui",
          )
        ) {
          return 'the code imports from "compositions/ui" (the repository path)'
        }
        const result = await resolveSnippet(snippets, id)
        return result.files.length > 0 ? undefined : "no files"
      },
    )
    expect(
      problems,
      "Snippets that do not resolve. Regenerate with `pnpm www generate:composition`.",
    ).toEqual([])
  })

  test("provider brings color-mode and its packages", async () => {
    const provider = await resolveSnippet(snippets, "provider")
    expect(provider.files.map((file) => file.path)).toEqual([
      "components/ui/provider.tsx",
      "components/ui/color-mode.tsx",
    ])
    expect(provider.npmDependencies).toContain("next-themes")
  })
})

describe("generated docs data has LF line endings", () => {
  // CRLF sources in the working tree (Windows) end up in the generated data,
  // as line endings of the files or as "\r" inside the code of examples and
  // snippets. The embed step of the MCP server refuses such data as well.
  const dirs = [
    join(generatedDir, "types"),
    join(generatedDir, "examples"),
    join(generatedDir, "theme"),
    join(wwwDir, "public", "compositions"),
  ]

  test("no generated JSON file contains a carriage return", () => {
    const files = dirs.flatMap((dir) =>
      readdirSync(dir, { recursive: true, encoding: "utf8" })
        .filter((file) => file.endsWith(".json"))
        .map((file) => join(dir, file)),
    )
    expect(files.length).toBeGreaterThan(300)

    const withCarriageReturn = files.flatMap((file) => {
      const text = readFileSync(file, "utf-8")
      const problems: string[] = []
      if (text.includes("\r")) problems.push("CRLF line endings")
      let inStrings = false
      JSON.stringify(JSON.parse(text), (_key, item: unknown) => {
        if (typeof item === "string" && item.includes("\r")) inStrings = true
        return item
      })
      if (inStrings) problems.push('"\\r" in its strings')
      const name = file
        .slice(wwwDir.length + 1)
        .split("\\")
        .join("/")
      return problems.length ? [`${name}: ${problems.join(", ")}`] : []
    })

    expect(
      withCarriageReturn,
      "Generated data with carriage returns. Check the sources out with LF line endings (.gitattributes: eol=lf, core.autocrlf=false) and regenerate the data.",
    ).toEqual([])
  })
})
