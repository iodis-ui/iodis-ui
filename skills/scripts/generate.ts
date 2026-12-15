/**
 * Writes the generated code of the skills from the data of the MCP server
 * (see `examples.ts`). Run with `pnpm skills:generate`; `pnpm www build` runs
 * it after `generate:examples`. Stops with exit 1 when something cannot be
 * generated (an unknown example, hand-written chart code, a diff that does
 * not match its snippet).
 */
import { readFileSync, readdirSync, writeFileSync } from "node:fs"
import { join, relative } from "node:path"
import { fileURLToPath } from "node:url"
import { generateMarkdown, repoData } from "./examples.ts"

const root = fileURLToPath(new URL("../../", import.meta.url))
const skillsDir = join(root, "skills")

async function main() {
  const data = repoData(root)
  const files = readdirSync(skillsDir, { recursive: true, encoding: "utf8" })
    .filter((file) => file.endsWith(".md"))
    .map((file) => join(skillsDir, file))
    .sort()

  let failed = false
  let changed = 0
  for (const file of files) {
    const text = readFileSync(file, "utf-8").replace(/\r\n/g, "\n")
    const result = await generateMarkdown(text, data, root)
    const name = relative(root, file).split("\\").join("/")
    for (const problem of result.problems) {
      failed = true
      console.error(`${name}:${problem.line}: ${problem.message}`)
    }
    if (result.text !== text) {
      writeFileSync(file, result.text)
      changed++
      console.log(`Updated ${name}`)
    }
  }
  console.log(
    `Skills: ${files.length} files, ${changed} updated from the examples and snippets of the MCP data.`,
  )
  if (failed) process.exit(1)
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error)
  process.exit(1)
})
