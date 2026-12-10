import { examplesLinks } from "@/utils/component-data-links"
import { uniq } from "@/utils/shared"
import { ensureDirSync } from "fs-extra"
import { writeFile } from "node:fs/promises"
import { join } from "node:path"
import { ProjectSdk } from "../utils/project-sdk"

interface ExamplesJson {
  name: string
  /** Set for linked entries: why the examples come from another page. */
  note?: string
  file: string | undefined
  snippet: string | null
  examples: Awaited<ReturnType<ProjectSdk["parseExamples"]>>
}

async function main() {
  const project = new ProjectSdk()

  const promises = project.components.map(
    async (component): Promise<ExamplesJson> => {
      const examples = await project.parseExamples(component)
      const snippet = project.getSnippetCode(component)
      const file = snippet ? project.getSnippetImportPath(component) : undefined
      return { name: component, file, snippet, examples }
    },
  )
  const result = await Promise.all(promises)

  // Index entries whose examples live under another name (`radio-group` →
  // `radio`, see utils/component-data-links.ts)
  const linked = Object.entries(examplesLinks).map(
    ([name, link]): ExamplesJson => {
      const own = result.find((json) => json.name === name)
      if (own && own.examples.length > 0) {
        throw new Error(
          `Examples link "${name}" → "${link.from}": "${name}" has examples of its own now; remove the link from utils/component-data-links.ts`,
        )
      }
      const source = result.find((json) => json.name === link.from)
      if (!source) {
        throw new Error(
          `Examples link "${name}" → "${link.from}": no such example group`,
        )
      }
      const examples = source.examples.filter(
        (example) => !link.match || link.match.test(example.content),
      )
      if (examples.length === 0) {
        throw new Error(
          `Examples link "${name}" → "${link.from}": no example matches ${link.match}`,
        )
      }
      const usesSnippet = examples.some((example) => example.hasSnippet)
      return {
        name,
        note: link.note,
        file: usesSnippet ? source.file : undefined,
        snippet: usesSnippet ? source.snippet : null,
        examples,
      }
    },
  )

  ensureDirSync(join(project.publicPath, "r", "examples"))

  const writePromises = [...result, ...linked]
    .filter((json) => json.examples.length > 0)
    .map((json) => {
      return writeFile(
        join(project.publicPath, "r", "examples", `${json.name}.json`),
        JSON.stringify(json, null, 2),
      )
    })

  const indexContent = result.flatMap((json) =>
    json.examples.map((ex) => ex.name),
  )

  await Promise.all([
    ...writePromises,
    writeFile(
      join(project.publicPath, "r", "examples", "index.json"),
      JSON.stringify(uniq(indexContent), null, 2),
    ),
  ])
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error)
  process.exit(1)
})
