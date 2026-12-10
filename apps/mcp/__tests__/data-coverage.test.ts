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
import { DataSource } from "../src/lib/data.ts"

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
