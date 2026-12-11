import { z } from "zod"
import {
  DataError,
  type DataSource,
  type SnippetFile,
  type SnippetIndexEntry,
  log,
} from "../lib/data.js"
import { errorResult, messageOf } from "../lib/result.js"
import type { Tool } from "../lib/types.js"

/** Snippets import each other from here in the repository. */
const SOURCE_DIR = "compositions/ui/"

/** The snippets every app needs, in the order they are usually added. */
export const SETUP_SNIPPETS = ["provider", "color-mode", "toaster", "tooltip"]

export interface SnippetResult {
  snippet: string
  /** Where the files go, relative to the project root. */
  directory: string
  files: { path: string; content: string }[]
  npmDependencies: string[]
  install: string | null
  cli: string
  usage: string
}

const USAGE: Record<string, string> = {
  provider:
    'Wrap the app root in <Provider> (import { Provider } from "@/components/ui/provider"). It sets up IodisProvider with defaultSystem and color mode. For a custom theme, replace defaultSystem with your system in provider.tsx; change nothing else.',
  "color-mode":
    'Color mode: useColorMode() (colorMode, setColorMode, toggleColorMode), useColorModeValue(light, dark), <ColorModeButton />, <LightMode>, <DarkMode>, all from "@/components/ui/color-mode". The provider snippet already includes it.',
  toaster:
    'Render <Toaster /> once, next to the app inside <Provider>, and show toasts with toaster.create({ title, description, type }) (import { Toaster, toaster } from "@/components/ui/toaster").',
  tooltip:
    'import { Tooltip } from "@/components/ui/tooltip"; <Tooltip content="Text"><Button>Hover</Button></Tooltip>.',
}

/**
 * The snippet with every snippet it imports (provider → color-mode), each
 * file once, the snippet itself first.
 */
export async function resolveSnippet(
  data: DataSource,
  id: string,
): Promise<SnippetResult> {
  const index = await data.snippetList()
  const byId = new Map<string, SnippetIndexEntry>(
    index.map((entry) => [entry.id, entry]),
  )
  if (!byId.has(id)) {
    throw new DataError(
      `IodisUI has no snippet "${id}". Snippets: ${index.map((entry) => entry.id).join(", ")}.`,
    )
  }

  const order: string[] = []
  const visit = (name: string) => {
    if (order.includes(name)) return
    order.push(name)
    for (const dep of byId.get(name)?.fileDependencies ?? []) {
      visit(dep.replace(SOURCE_DIR, "").replace(/^\.\//, ""))
    }
  }
  visit(id)

  const snippets: SnippetFile[] = await Promise.all(
    order.map((name) => data.snippet(name)),
  )
  const npmDependencies = [
    ...new Set(snippets.flatMap((snippet) => snippet.npmDependencies)),
  ]

  return {
    snippet: id,
    directory:
      "src/components/ui (Vite and Next.js with src/), components/ui (Next.js without src/), app/components/ui (Remix). Import them as @/components/ui/<name>.",
    files: snippets.map((snippet) => ({
      path: `components/ui/${snippet.file.name}`,
      content: snippet.file.content.replaceAll(SOURCE_DIR, "./"),
    })),
    npmDependencies,
    install: npmDependencies.length
      ? `npm i ${npmDependencies.join(" ")}`
      : null,
    cli: `npx @iodis-ui/cli snippet add ${id}`,
    usage:
      USAGE[id] ??
      `import { ${snippets[0].component} } from "@/components/ui/${id}"`,
  }
}

export const getSnippetTool: Tool<{ snippetList: string[] }> = {
  name: "get_snippet",
  description: [
    "Get the code of an IodisUI snippet: ready-made files for components/ui that the app imports from @/components/ui/<name>.",
    `Always use it for the setup snippets (${SETUP_SNIPPETS.join(", ")}): never write the Provider, the color mode or the Toaster by hand.`,
    "Returns every file to write (the snippet and the snippets it imports), the npm packages to install and how to use it.",
    "The same files come from `npx @iodis-ui/cli snippet add <name>`, which works offline.",
  ].join(" "),
  async ctx(data) {
    try {
      const list = await data.snippetList()
      return { snippetList: list.map((entry) => entry.id) }
    } catch (error) {
      log(`get_snippet: no snippet list (${messageOf(error)})`)
      return { snippetList: [] }
    }
  },
  exec(server, { ctx, name, description, data }) {
    const nameDescription = `The snippet, e.g. ${SETUP_SNIPPETS.join(", ")}`
    server.tool(
      name,
      description,
      {
        name:
          ctx.snippetList.length > 0
            ? z
                .enum(ctx.snippetList as [string, ...string[]])
                .describe(nameDescription)
            : z.string().describe(nameDescription),
      },
      async ({ name: snippet }) => {
        try {
          const result = await resolveSnippet(data, snippet)
          return {
            content: [{ type: "text", text: JSON.stringify(result, null, 2) }],
          }
        } catch (error) {
          return errorResult(`Failed to get the snippet ${snippet}`, error)
        }
      },
    )
  },
}
