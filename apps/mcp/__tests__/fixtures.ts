import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { dirname, join } from "node:path"
import { searchFuseOptions } from "../../www/lib/search-data.ts"

export function tempDir(prefix: string): {
  dir: string
  cleanup: () => void
} {
  const dir = mkdtempSync(join(tmpdir(), `iodis-mcp-${prefix}-`))
  return { dir, cleanup: () => rmSync(dir, { recursive: true, force: true }) }
}

export function writeJson(root: string, path: string, value: unknown) {
  const file = join(root, path)
  mkdirSync(dirname(file), { recursive: true })
  writeFileSync(file, JSON.stringify(value))
}

/** A small built-in data directory, in the format of `scripts/embed-data.ts`. */
export function writeDataDir(dir: string, label = "embedded") {
  writeJson(dir, "manifest.json", {
    formatVersion: 1,
    generatedAt: "2026-12-10T00:00:00.000Z",
    components: 4,
    charts: 1,
    types: 2,
    examples: 1,
    searchItems: 2,
  })
  writeJson(dir, "types/index.json", {
    components: ["button", "stack", "hstack", "radio"],
    charts: ["bar-chart", "button"],
  })
  writeJson(dir, "types/button.json", { source: label, size: ["sm", "md"] })
  writeJson(dir, "types/stack.json", { source: label, direction: ["row"] })
  writeJson(dir, "examples/button.json", {
    name: "button",
    source: label,
    examples: [{ name: "button-basic", content: "<Button />" }],
  })
  writeJson(dir, "theme/index.json", [{ key: "colors", source: label }])
  writeJson(dir, "theme/tokens.json", ["colors", "spacing"])
  writeJson(dir, "search.json", {
    fuseOptions: searchFuseOptions,
    items: [
      {
        label: "Button",
        value: "docs/components/button",
        description: "Used to trigger an action",
        category: "Component",
      },
      {
        label: "Theming",
        value: "docs/theming/overview",
        description: "Customize the design tokens",
        category: "Styling",
      },
    ],
  })
}

/** Responses of a fake docs site, by path. */
export function remoteSite(): Record<string, unknown> {
  return {
    "/api/types": { components: ["button", "remote-only"], charts: [] },
    "/api/types/button": { source: "remote" },
    "/r/examples/button.json": { name: "button", source: "remote" },
    "/api/theme": [{ key: "colors", source: "remote" }],
    "/api/theme/tokens": ["colors", "remote-tokens"],
    "/api/search?query=button": [
      {
        label: "Button",
        slug: "/docs/components/button",
        url: "https://docs.example.test/docs/components/button",
        description: "From the site",
        category: "Component",
      },
    ],
  }
}

/** A `fetch` that answers from `site` and records the requested paths. */
export function fakeFetch(site: Record<string, unknown>, base: string) {
  const calls: string[] = []
  const impl = (async (input: string | URL | Request) => {
    const url = String(input)
    const path = url.slice(base.length)
    calls.push(path)
    if (!(path in site)) {
      return new Response(JSON.stringify({ error: "not found" }), {
        status: 404,
      })
    }
    return Response.json(site[path])
  }) as typeof fetch
  return { impl, calls }
}

/** A `fetch` that fails like Node does when nothing listens on the port. */
export function refusedFetch() {
  const calls: string[] = []
  const impl = (async (input: string | URL | Request) => {
    calls.push(String(input))
    throw new TypeError("fetch failed", {
      cause: Object.assign(new Error("connect ECONNREFUSED 127.0.0.1:1"), {
        code: "ECONNREFUSED",
      }),
    })
  }) as typeof fetch
  return { impl, calls }
}

/** A `fetch` that must not be called. */
export function noFetch() {
  const calls: string[] = []
  const impl = (async (input: string | URL | Request) => {
    calls.push(String(input))
    throw new Error("network access is not allowed in this test")
  }) as typeof fetch
  return { impl, calls }
}
