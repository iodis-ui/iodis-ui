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
  /** The way to add the snippet: first, so it is read first. */
  cli: string
  instructions: string
  snippet: string
  /** Where the files go, relative to the project root. */
  directory: string
  /** `lines`: to check that a file was written whole. */
  files: { path: string; lines: number; content: string }[]
  npmDependencies: string[]
  install: string | null
  usage: string
}

/** Lines of a file (a final newline does not start a line). */
export function lineCount(content: string): number {
  if (content === "") return 0
  const lines = content.split("\n").length
  return content.endsWith("\n") ? lines - 1 : lines
}

export function cliCommand(id: string): string {
  return `npx @iodis-ui/cli snippet add ${id}`
}

/**
 * Snippets written by hand from this tool's answer came out shortened
 * (exports and lines dropped, ai-eval EVAL-2). The CLI writes them exactly.
 */
function instructions(id: string): string {
  return [
    `Run \`${cliCommand(id)}\` in the project root: it works offline, writes these files unchanged to the right folder and installs their packages.`,
    "Only if you cannot run shell commands: write every file of `files` with exactly its `content`, without any change: do not shorten, reformat, reorder or merge it, and keep every export, even the ones the app does not use yet.",
    "Each written file must have the number of lines given in `lines`. Then install `npmDependencies` (`install`).",
  ].join(" ")
}

const USAGE: Record<string, string> = {
  provider:
    'Wrap the app root in <Provider> (import { Provider } from "@/components/ui/provider"). It sets up IodisProvider with defaultSystem and color mode. For a custom theme, replace defaultSystem with your system in provider.tsx; change nothing else.',
  "color-mode":
    'Color mode: useColorMode() (colorMode, setColorMode, toggleColorMode), useColorModeValue(light, dark), <ColorModeButton />, <LightMode>, <DarkMode>, all from "@/components/ui/color-mode". The provider snippet already includes it.',
  toaster:
    'Add it only when the app shows toasts. Render <Toaster /> once, next to the app inside <Provider>, and show toasts with toaster.create({ title, description, type }) (import { Toaster, toaster } from "@/components/ui/toaster"). The position is `placement` in createToaster in toaster.tsx (default "bottom-end"); change nothing else in the file.',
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
    cli: cliCommand(id),
    instructions: instructions(id),
    snippet: id,
    directory:
      "src/components/ui (Vite and Next.js with src/), components/ui (Next.js without src/), app/components/ui (Remix). Import them as @/components/ui/<name>.",
    files: snippets.map((snippet) => {
      const content = snippet.file.content.replaceAll(SOURCE_DIR, "./")
      return {
        path: `components/ui/${snippet.file.name}`,
        lines: lineCount(content),
        content,
      }
    }),
    npmDependencies,
    install: npmDependencies.length
      ? `npm i ${npmDependencies.join(" ")}`
      : null,
    usage:
      USAGE[id] ??
      `import { ${snippets[0].component} } from "@/components/ui/${id}"`,
  }
}

export const getSnippetTool: Tool<{ snippetList: string[] }> = {
  name: "get_snippet",
  description: [
    "Add IodisUI snippets with `npx @iodis-ui/cli snippet add <name>` (e.g. `snippet add provider`): it works offline and writes the files exactly. Never write the Provider, the color mode or the Toaster by hand.",
    `This tool is for when you cannot run shell commands: it returns the same files (the snippet and the snippets it imports), which must be written without any change, the npm packages to install and how to use the snippet. Setup snippets: ${SETUP_SNIPPETS.join(", ")}; add toaster only when the app shows toasts.`,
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
