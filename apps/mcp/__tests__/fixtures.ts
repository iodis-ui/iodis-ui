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

function snippet(
  id: string,
  content: string,
  deps: { files?: string[]; npm?: string[] } = {},
) {
  const component = id
    .split("-")
    .map((part) => part[0].toUpperCase() + part.slice(1))
    .join("")
  const meta = {
    type: "composition",
    npmDependencies: deps.npm ?? [],
    fileDependencies: deps.files ?? [],
  }
  return {
    index: { ...meta, id, file: `${id}.tsx`, component },
    file: { ...meta, id, file: { name: `${id}.tsx`, content }, component },
  }
}

/** Snippets as in `apps/www/public/compositions`: provider needs color-mode. */
export function snippetFixtures() {
  const snippets = [
    snippet(
      "provider",
      'import { ColorModeProvider } from "./color-mode"\nexport function Provider() {}\n',
      { files: ["compositions/ui/color-mode"] },
    ),
    snippet("color-mode", "export function ColorModeProvider() {}\n", {
      npm: ["next-themes", "react-icons"],
    }),
    // A relative file dependency, as pagination has ./link-button
    snippet("toaster", "export const toaster = {}\n", {
      files: ["./color-mode"],
    }),
  ]
  return {
    index: snippets.map((s) => s.index),
    files: Object.fromEntries(snippets.map((s) => [s.index.id, s.file])),
  }
}

/** Writes the snippets to `dir` (`<id>.json` and `index.json`). */
export function writeSnippets(root: string, dir: string) {
  const { index, files } = snippetFixtures()
  writeJson(root, `${dir}/index.json`, index)
  for (const [id, file] of Object.entries(files)) {
    writeJson(root, `${dir}/${id}.json`, file)
  }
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
    snippets: 3,
  })
  writeSnippets(dir, "snippets")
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
