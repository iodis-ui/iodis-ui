// @vitest-environment node
/**
 * The code in the skills must work with the current IodisUI: every code
 * block type-checks against `@iodis-ui/react` / `@iodis-ui/charts`, every
 * style value is a token that exists, and every component named in the text
 * is exported. See `skill-code.ts` for how the blocks are checked.
 *
 * When this fails: fix the skill (the message names the file and line).
 * Check an API with the MCP server (`get_component_props`) or the sources in
 * `packages/react/src`.
 */
import { readFileSync, readdirSync } from "node:fs"
import { createRequire } from "node:module"
import { join } from "node:path"
import { fileURLToPath, pathToFileURL } from "node:url"
import { beforeAll, describe, expect, test } from "vitest"
import { defaultSystem } from "../../packages/react/src/index.ts"
import {
  type CodeBlock,
  type GeneratedFile,
  type ModuleExports,
  type Problem,
  type TokenSystem,
  checkTokens,
  customTokens,
  extractBlocks,
  inlineAttributes,
  inlineCode,
  inlineComponentNames,
  isChecked,
  lineOf,
  markdownFiles,
  readText,
  toSourceFile,
  typecheck,
} from "./skill-code.ts"

const here = fileURLToPath(new URL(".", import.meta.url))
const root = join(here, "..", "..")
const skillsDir = join(root, "skills")
const outDir = join(root, "node_modules", ".cache", "skill-code")

/**
 * Names in the text that are not IodisUI exports on purpose: outdated APIs
 * the skills warn about, and names from React, Next.js and Recharts.
 */
const NOT_IODIS = new Set([
  // Outdated APIs, named as "do not use"
  "FormControl",
  "Modal",
  "ColorModeScript",
  // Other packages
  "React",
  "ReactNode",
  "CSSProperties",
  "NextLink",
  "NextImage",
  "Link",
  "Image",
  "AppProps",
  "BarChart",
  "AreaChart",
  "LineChart",
  "PieChart",
  "Bar",
  "Area",
  "Line",
  "Pie",
  "Cell",
  "Label",
  "Legend",
  "Tooltip",
  "CartesianGrid",
  "XAxis",
  "YAxis",
  "Recharts",
  "TypeScript",
  "Tailwind",
  "CSS",
  "HTML",
  "JSX",
  "TSX",
  "Server",
  "Client",
  "App",
  "Router",
  "Provider",
  "Toaster",
  "ColorModeButton",
  "LightMode",
  "DarkMode",
  "BarListData",
  "BarSegmentData",
  "ChartColor",
  "Tokens",
  "UseChartProps",
])

/** What the snippets export (`@/components/ui/*`): Provider, ColorModeProvider, ... */
function snippetExports(): string[] {
  const dir = join(root, "apps", "compositions", "src", "ui")
  return readdirSync(dir).flatMap((file) =>
    [
      ...readFileSync(join(dir, file), "utf-8").matchAll(
        /export\s+(?:function|const)\s+([A-Z]\w*)/g,
      ),
    ].map((m) => m[1]),
  )
}

const styleTypes = defaultSystem.utility.getTypes() as Map<string, string[]>

const system: TokenSystem = {
  hasToken: (name) => !!defaultSystem.tokens.getByName(name),
  propTypes(prop) {
    const longhand = defaultSystem.utility.resolveShorthand(prop)
    const types = styleTypes.get(longhand) ?? styleTypes.get(prop)
    if (!types) return undefined
    return {
      categories: types.flatMap(
        (t) => t.match(/^Tokens\["(\w+)"\]$/)?.[1] ?? [],
      ),
      literals: types.flatMap((t) => t.match(/^"(.*)"$/)?.[1] ?? []),
    }
  },
  isStyleProp: (prop) => defaultSystem.isValidProperty(prop),
  resolves: (prop, value) =>
    JSON.stringify(defaultSystem.utility.transform(prop, value) ?? {}).includes(
      "var(--io-",
    ),
}

interface Checked {
  problems: Problem[]
  blocks: CodeBlock[]
}

async function moduleExports(): Promise<ModuleExports> {
  const keys = async (specifier: string) =>
    Object.keys(await import(/* @vite-ignore */ specifier))
  return {
    "@iodis-ui/react": await keys("@iodis-ui/react"),
    "@iodis-ui/charts": await keys("@iodis-ui/charts"),
    // Resolved like @iodis-ui/charts resolves it
    recharts: await keys(
      pathToFileURL(
        createRequire(join(root, "packages", "charts", "package.json")).resolve(
          "recharts",
        ),
      ).href,
    ),
    react: await keys("react"),
  }
}

/** All checks for a set of Markdown texts, with one tsgo run. */
async function checkMarkdown(
  texts: { file: string; text: string }[],
  exportsOf: ModuleExports,
): Promise<Checked> {
  const problems: Problem[] = []
  const blocks: CodeBlock[] = []
  const generated: GeneratedFile[] = []

  const fromSnippets = new Set(snippetExports())
  for (const { file, text } of texts) {
    const fileBlocks = extractBlocks(file, text).filter(isChecked)
    blocks.push(...fileBlocks)
    const custom = customTokens(fileBlocks.map((block) => block.code))

    fileBlocks.forEach((block) => {
      generated.push(toSourceFile(block, generated.length, exportsOf))
      for (const p of checkTokens(system, custom, block.code)) {
        problems.push({
          where: `${file}:${block.line + lineOf(block.code, p.offset) - 1}`,
          message: p.message,
        })
      }
    })

    for (const span of inlineCode(text)) {
      const jsx = inlineAttributes(span.code)
      if (jsx) {
        for (const p of checkTokens(system, custom, jsx)) {
          problems.push({ where: `${file}:${span.line}`, message: p.message })
        }
      }
      for (const name of inlineComponentNames(span.code)) {
        const [base, part] = name.split(".")
        const owner = Object.keys(exportsOf).find((spec) =>
          exportsOf[spec].includes(base),
        )
        const iodis = !!owner && owner.startsWith("@iodis-ui/")
        if (!iodis && (NOT_IODIS.has(base) || fromSnippets.has(base))) continue
        if (!owner || owner === "react") {
          problems.push({
            where: `${file}:${span.line}`,
            message: `"${name}" is not exported by @iodis-ui/react or @iodis-ui/charts`,
          })
        } else if (part && owner.startsWith("@iodis-ui/")) {
          const mod = (await import(/* @vite-ignore */ owner)) as Record<
            string,
            Record<string, unknown>
          >
          if (!(part in (mod[base] ?? {}))) {
            problems.push({
              where: `${file}:${span.line}`,
              message: `"${name}": ${base} has no part ${part}`,
            })
          }
        }
      }
    }
  }

  problems.push(...typecheck(root, outDir, generated))
  return { problems, blocks }
}

const format = (problems: Problem[]) =>
  problems.map((p) => `${p.where}: ${p.message}`)

// A Markdown file with one mistake of each kind, to show the checks catch them
const BAD = [
  "# Bad",
  "",
  "```tsx",
  "<Field.Root>",
  "  <Field.HelpText>Never shared</Field.HelpText>", // line 5: part
  "</Field.Root>",
  "```",
  "",
  "```tsx",
  'import { Button, FormControl } from "@iodis-ui/react"', // line 10: component
  "export const A = () => <Button isDisabled>Save</Button>", // line 11: prop
  "```",
  "",
  "```tsx",
  '<Container maxW="container.lg" />', // line 15: token
  '<Box bg="bg.surface" css={{ "--segment-bg": "red" }} />', // line 16: token, CSS variable
  "```",
  "",
  "```ts",
  'import { defineConfig } from "@iodis-ui/react"',
  "export const config = defineConfig({",
  "  theme: {",
  '    tokens: { colors: { brand: { 500: { value: "#3b82f6" } } } },',
  "    semanticTokens: {",
  '      colors: { "brand.solid": { value: "{colors.brand.950}" } },', // line 25: reference
  "    },",
  "  },",
  "})",
  "```",
  "",
  'Use `Field.HelpText` and `<Box bg="bg.subtle" />`, not ~~`FormHelperText`~~.', // line 31: inline name
  "",
  "```tsx",
  'import { Box, Field } from "@iodis-ui/react"',
  "export const Ok = () => (",
  '  <Box bg="brand.solid" colorPalette="brand" rounded="xl" p={[4, 6]} _hover={{ bg: "bg.muted" }}>',
  "    <Field.HelperText>Fine</Field.HelperText>",
  "  </Box>",
  ")",
  "```",
].join("\n")

let exportsOf: ModuleExports
let result: Checked

beforeAll(async () => {
  exportsOf = await moduleExports()
  const texts = markdownFiles(skillsDir).map((path) => ({
    file: `skills/${path
      .slice(skillsDir.length + 1)
      .split("\\")
      .join("/")}`,
    text: readText(path),
  }))
  texts.push({ file: "fixture/bad.md", text: BAD })
  result = await checkMarkdown(texts, exportsOf)
}, 180_000)

describe("the checks catch mistakes (fixture)", () => {
  const at = (line: number) =>
    format(result.problems.filter((p) => p.where === `fixture/bad.md:${line}`))

  test("a part that does not exist", () => {
    expect(at(5).join("\n")).toMatch(/HelpText/)
  })
  test("a component that does not exist", () => {
    expect(at(10).join("\n")).toMatch(/FormControl/)
  })
  test("a prop that does not exist", () => {
    expect(at(11).join("\n")).toMatch(/isDisabled/)
  })
  test("a token that does not exist", () => {
    expect(at(15)).toEqual([
      'fixture/bad.md:15: unknown token "container.lg" for maxW (sizes)',
    ])
    expect(at(16).join("\n")).toMatch(/unknown token "bg.surface"/)
  })
  test("a custom CSS variable", () => {
    expect(at(16).join("\n")).toMatch(/custom CSS variable "--segment-bg"/)
  })
  test("a token reference to a step the palette does not define", () => {
    expect(at(25).join("\n")).toMatch(/\{colors\.brand\.950\}/)
  })
  test("a component name in the text", () => {
    expect(at(31)).toEqual([
      'fixture/bad.md:31: "Field.HelpText": Field has no part HelpText',
    ])
  })
  test("correct code passes", () => {
    const fine = result.problems.filter((p) =>
      /^fixture\/bad\.md:(3[3-9]|40)$/.test(p.where),
    )
    expect(format(fine)).toEqual([])
  })
})

describe("skills", () => {
  test("have code blocks to check", () => {
    const skillBlocks = result.blocks.filter((b) =>
      b.file.startsWith("skills/"),
    )
    expect(skillBlocks.length).toBeGreaterThan(30)
  })

  test("every code block type-checks and uses existing tokens and components", () => {
    const problems = result.problems.filter(
      (p) => !p.where.startsWith("fixture/"),
    )
    expect(format(problems)).toEqual([])
  })
})
