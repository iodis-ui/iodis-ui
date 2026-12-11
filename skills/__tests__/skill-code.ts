/**
 * Checks the code in the Markdown files of the skills (`skills/`) against
 * the current IodisUI packages:
 *
 * 1. Every ```ts / ```tsx / ```js / ```jsx block is type-checked (tsgo)
 *    against `@iodis-ui/react` and `@iodis-ui/charts` (the sources), with
 *    the snippets of `apps/compositions/src/ui` as `@/components/ui/*`.
 *    A component, part or prop that does not exist is a type error.
 * 2. Style values in the blocks and in inline code (`bg="bg.subtle"`) are
 *    checked against the tokens of `defaultSystem`, because style props also
 *    accept any string and the type check alone does not catch a wrong
 *    token (`maxW="container.lg"`). Tokens defined in the theme examples of
 *    the same file (`tokens`, `semanticTokens`) count as known.
 * 3. Component names in inline code (`Field.HelperText`) must be exports of
 *    the packages.
 *
 * A block is checked as written when it has an `import` or `export`.
 * Otherwise it is a fragment: JSX only (`<Box ... />`) or statements, and
 * the components and hooks it uses are imported for it from
 * `@iodis-ui/react`, `@iodis-ui/charts`, `recharts` or `react`, in that
 * order. A name that none of them exports stays unresolved and fails.
 */
import { execFileSync } from "node:child_process"
import {
  mkdirSync,
  readFileSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from "node:fs"
import { join, relative, resolve, sep } from "node:path"
import ts from "typescript"

export interface CodeBlock {
  /** Path of the Markdown file, relative to the repository root. */
  file: string
  /** 1-based line of the first line of code (after the fence). */
  line: number
  lang: string
  code: string
}

export interface Problem {
  /** `skills/...md:line` */
  where: string
  message: string
}

export interface TokenSystem {
  /** `colors.bg.subtle` → true */
  hasToken(name: string): boolean
  /** Allowed values of a style prop: token categories and literal values. */
  propTypes(
    prop: string,
  ): { categories: string[]; literals: string[] } | undefined
  /** Whether a prop is a style prop. */
  isStyleProp(prop: string): boolean
  /** Resolves a style value; returns true when it became a token variable. */
  resolves(prop: string, value: string): boolean
}

const CHECKED_LANGS = new Set(["ts", "tsx", "js", "jsx", "typescript"])

/** Values of token props that are plain CSS, not tokens. */
const CSS_KEYWORDS = new Set([
  "auto",
  "none",
  "inherit",
  "initial",
  "unset",
  "revert",
  "currentColor",
  "transparent",
  "fit-content",
  "min-content",
  "max-content",
  "normal",
  "solid",
  "dashed",
  "dotted",
])

/** Conditions and breakpoints are keys of nested style objects. */
const CONDITION_KEY = /^(_|base$|sm$|md$|lg$|xl$|2xl$|@)/

export function markdownFiles(dir: string): string[] {
  return readdirSync(dir, { recursive: true, encoding: "utf8" })
    .filter((file) => file.endsWith(".md"))
    .map((file) => join(dir, file))
    .sort()
}

export function extractBlocks(file: string, text: string): CodeBlock[] {
  const blocks: CodeBlock[] = []
  const lines = text.split("\n")
  let open: { lang: string; line: number; indent: string } | null = null
  let body: string[] = []
  lines.forEach((raw, index) => {
    const fence = raw.match(/^(\s*)```\s*([\w-]*)/)
    if (!open && fence) {
      open = { lang: fence[2].toLowerCase(), line: index + 2, indent: fence[1] }
      body = []
    } else if (open && /^\s*```\s*$/.test(raw)) {
      const { lang, line, indent } = open
      blocks.push({
        file,
        line,
        lang,
        code: body
          .map((l) => (l.startsWith(indent) ? l.slice(indent.length) : l))
          .join("\n"),
      })
      open = null
    } else if (open) {
      body.push(raw)
    }
  })
  return blocks
}

/** Inline code spans outside fenced blocks, with their line. */
export function inlineCode(text: string): { line: number; code: string }[] {
  const spans: { line: number; code: string }[] = []
  let inFence = false
  text.split("\n").forEach((raw, index) => {
    if (/^\s*```/.test(raw)) {
      inFence = !inFence
      return
    }
    if (inFence) return
    // ~~`Field.HelpText`~~ marks a name as wrong on purpose (outdated API)
    for (const match of raw.matchAll(/(~~)?`([^`]+)`(~~)?/g)) {
      if (match[1] && match[3]) continue
      spans.push({ line: index + 1, code: match[2] })
    }
  })
  return spans
}

export function isChecked(block: CodeBlock): boolean {
  return CHECKED_LANGS.has(block.lang)
}

function isModule(code: string): boolean {
  return /^\s*(import|export)\s/m.test(code)
}

function isJsxFragment(code: string): boolean {
  const first = code
    .split("\n")
    .find((line) => line.trim() && !line.trim().startsWith("//"))
  return !!first && first.trim().startsWith("<")
}

/** Names a fragment uses and does not declare: JSX tags and called hooks. */
function usedNames(code: string): string[] {
  const declared = new Set(
    [
      ...code.matchAll(
        /\b(?:function|const|let|var|class|interface|type)\s+([A-Za-z_$][\w$]*)/g,
      ),
    ].map((m) => m[1]),
  )
  const names = new Set<string>()
  for (const m of code.matchAll(/<([A-Z][\w$]*)/g)) names.add(m[1])
  for (const m of code.matchAll(/\b(use[A-Z][\w$]*)\s*[<(]/g)) names.add(m[1])
  return [...names].filter((name) => !declared.has(name))
}

export interface ModuleExports {
  /** Module specifier → its runtime exports. */
  [specifier: string]: string[]
}

export interface GeneratedFile {
  block: CodeBlock
  /** File name inside the generated project. */
  name: string
  content: string
  /** Lines added before the code. */
  offset: number
}

export function toSourceFile(
  block: CodeBlock,
  index: number,
  exportsOf: ModuleExports,
): GeneratedFile {
  const ext = block.lang === "ts" || block.lang === "typescript" ? "ts" : "tsx"
  const base = block.file
    .replace(/^skills\//, "")
    .replace(/\.md$/, "")
    .replace(/[^\w]+/g, "_")
  const name = `${base}_${String(index).padStart(3, "0")}_L${block.line}.${ext}`

  if (isModule(block.code)) {
    return { block, name, content: `${block.code}\n`, offset: 0 }
  }

  // A fragment: import what it uses
  const imports = new Map<string, string[]>()
  for (const used of usedNames(block.code)) {
    const from = Object.keys(exportsOf).find((spec) =>
      exportsOf[spec].includes(used),
    )
    if (!from) continue // stays unresolved: a type error
    imports.set(from, [...(imports.get(from) ?? []), used])
  }
  const header = [...imports]
    .map(
      ([from, names]) => `import { ${names.sort().join(", ")} } from "${from}"`,
    )
    .concat("export {}")

  if (isJsxFragment(block.code) && ext === "tsx") {
    header.push("export function Fragment() {", "  return (", "    <>")
    return {
      block,
      name,
      content: `${header.join("\n")}\n${block.code}\n    </>\n  )\n}\n`,
      offset: header.length,
    }
  }
  return {
    block,
    name,
    content: `${header.join("\n")}\n${block.code}\n`,
    offset: header.length,
  }
}

/** The tsconfig of the generated project; paths point into the repository. */
export function checkTsconfig(repoRoot: string, outDir: string) {
  const to = (path: string) =>
    relative(outDir, join(repoRoot, path)).split(sep).join("/")
  return {
    compilerOptions: {
      target: "ESNext",
      module: "ESNext",
      moduleResolution: "bundler",
      moduleDetection: "force",
      jsx: "react-jsx",
      lib: ["DOM", "DOM.Iterable", "ESNext"],
      strict: true,
      noEmit: true,
      skipLibCheck: true,
      allowImportingTsExtensions: true,
      customConditions: ["dev"],
      types: ["node"],
      paths: {
        "@iodis-ui/react": [to("packages/react/src/index.ts")],
        "@iodis-ui/react/*": [to("packages/react/src/*")],
        "@iodis-ui/charts": [to("packages/charts/src/index.ts")],
        "@/components/ui/*": [to("apps/compositions/src/ui/*")],
        "compositions/*": [to("apps/compositions/src/*")],
        recharts: [to("packages/charts/node_modules/recharts")],
        "next/*": [to("apps/www/node_modules/next/*")],
        "next-themes": [to("apps/compositions/node_modules/next-themes")],
        "react-icons/*": [to("apps/compositions/node_modules/react-icons/*")],
      },
    },
    include: ["blocks/**/*"],
  }
}

/**
 * Type-checks the generated files with tsgo. Returns one problem per error
 * in a block, at its line in the Markdown file. Errors outside the blocks
 * (the packages themselves) are returned as well.
 */
export function typecheck(
  repoRoot: string,
  outDir: string,
  files: GeneratedFile[],
): Problem[] {
  // tsc reports no type errors at all while any file has a syntax error, so
  // files with syntax errors are reported here and left out of the run
  const problems: Problem[] = []
  const valid = files.filter((file) => {
    const sf = ts.createSourceFile(
      file.name,
      file.content,
      ts.ScriptTarget.Latest,
      true,
      file.name.endsWith(".ts") ? ts.ScriptKind.TS : ts.ScriptKind.TSX,
    )
    const diagnostics =
      (sf as unknown as { parseDiagnostics: ts.DiagnosticWithLocation[] })
        .parseDiagnostics ?? []
    for (const d of diagnostics) {
      const line = sf.getLineAndCharacterOfPosition(d.start).line
      problems.push({
        where: `${file.block.file}:${file.block.line + Math.max(0, line - file.offset)}`,
        message: `TS${d.code} ${ts.flattenDiagnosticMessageText(d.messageText, " ")}`,
      })
    }
    return diagnostics.length === 0
  })
  files = valid

  rmSync(outDir, { recursive: true, force: true })
  mkdirSync(join(outDir, "blocks"), { recursive: true })
  writeFileSync(
    join(outDir, "tsconfig.json"),
    JSON.stringify(checkTsconfig(repoRoot, outDir), null, 2),
  )
  for (const file of files) {
    writeFileSync(join(outDir, "blocks", file.name), file.content)
  }
  // What a project has next to the code of the blocks: the App of
  // `import App from "./App"` and the types of CSS Modules (vite/client)
  writeFileSync(
    join(outDir, "blocks", "App.tsx"),
    "export default function App() {\n  return null\n}\n",
  )
  writeFileSync(
    join(outDir, "blocks", "env.d.ts"),
    'declare module "*.module.css" {\n  const classes: Record<string, string>\n  export default classes\n}\n',
  )

  const tsgo = join(
    repoRoot,
    "node_modules",
    "@typescript",
    "native-preview",
    "bin",
    "tsgo",
  )
  let output = ""
  try {
    execFileSync(
      process.execPath,
      [tsgo, "-p", join(outDir, "tsconfig.json"), "--pretty", "false"],
      { cwd: outDir, encoding: "utf8", stdio: "pipe" },
    )
  } catch (error) {
    const e = error as { stdout?: string; stderr?: string }
    output = `${e.stdout ?? ""}${e.stderr ?? ""}`
    if (!output.trim()) throw error
  }

  const byName = new Map(files.map((file) => [file.name, file]))
  for (const line of output.split(/\r?\n/)) {
    const m = line.match(/^(.+?)\((\d+),(\d+)\): error (TS\d+): (.*)$/)
    if (!m) {
      if (line.trim() && problems.length) {
        problems[problems.length - 1].message += ` ${line.trim()}`
      }
      continue
    }
    const [, path, lineNo, , code, message] = m
    const name = path.split(/[\\/]/).at(-1) ?? path
    const file = path.includes("blocks") ? byName.get(name) : undefined
    if (file) {
      const mdLine =
        file.block.line + Math.max(0, Number(lineNo) - 1 - file.offset)
      problems.push({
        where: `${file.block.file}:${mdLine}`,
        message: `${code} ${message}`,
      })
    } else {
      problems.push({ where: path, message: `${code} ${message}` })
    }
  }
  return problems
}

/** Custom tokens declared in `tokens: {}` / `semanticTokens: {}` objects. */
export function customTokens(sources: string[]): Set<string> {
  const names = new Set<string>()
  for (const text of sources) {
    const sf = ts.createSourceFile(
      "x.tsx",
      text,
      ts.ScriptTarget.Latest,
      true,
      ts.ScriptKind.TSX,
    )
    const collect = (node: ts.ObjectLiteralExpression, path: string[]) => {
      for (const prop of node.properties) {
        if (!ts.isPropertyAssignment(prop)) continue
        const key = propName(prop.name)
        if (key === undefined) continue
        if (key === "value") {
          if (path.length >= 2) names.add(path.join("."))
          continue
        }
        if (ts.isObjectLiteralExpression(prop.initializer)) {
          collect(prop.initializer, [...path, ...key.split(".")])
        }
      }
    }
    const visit = (node: ts.Node) => {
      if (
        ts.isPropertyAssignment(node) &&
        ["tokens", "semanticTokens"].includes(propName(node.name) ?? "") &&
        ts.isObjectLiteralExpression(node.initializer)
      ) {
        collect(node.initializer, [])
      }
      ts.forEachChild(node, visit)
    }
    visit(sf)
  }
  return names
}

function propName(name: ts.PropertyName): string | undefined {
  if (
    ts.isIdentifier(name) ||
    ts.isStringLiteral(name) ||
    ts.isNumericLiteral(name)
  ) {
    return name.text
  }
  return undefined
}

function stringValue(node: ts.Node | undefined): string | undefined {
  if (!node) return undefined
  if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node))
    return node.text
  if (ts.isJsxExpression(node)) return stringValue(node.expression)
  if (ts.isParenthesizedExpression(node)) return stringValue(node.expression)
  return undefined
}

/** Whether `value` of `prop` is a known token, a literal of the prop or plain CSS. */
function checkStyleValue(
  system: TokenSystem,
  custom: Set<string>,
  prop: string,
  value: string,
): string | undefined {
  if (prop.startsWith("--") && !prop.startsWith("--io-")) {
    return `custom CSS variable "${prop}": use colorPalette, a slot recipe or a theme token`
  }
  const types = system.propTypes(prop)
  if (!types) return undefined
  if (types.literals.includes(value)) return undefined

  if (prop === "colorPalette") {
    const palette = [...custom].some((name) =>
      name.startsWith(`colors.${value}.`),
    )
    return palette ? undefined : `unknown color palette "${value}"`
  }

  if (system.resolves(prop, value)) return undefined
  if (
    types.categories.some(
      (cat) =>
        system.hasToken(`${cat}.${value}`) || custom.has(`${cat}.${value}`),
    )
  ) {
    return undefined
  }

  const tokenLike =
    /^[a-zA-Z][\w-]*(\.[\w/-]+)+$/.test(value) ||
    (/^[a-zA-Z][\w-]*$/.test(value) && !CSS_KEYWORDS.has(value))
  if (!tokenLike || types.categories.length === 0) return undefined
  return `unknown token "${value}" for ${prop} (${types.categories.join(", ")})`
}

/** Checks the style values and token references in one source text. */
export function checkTokens(
  system: TokenSystem,
  custom: Set<string>,
  text: string,
): { offset: number; message: string }[] {
  const sf = ts.createSourceFile(
    "x.tsx",
    text,
    ts.ScriptTarget.Latest,
    true,
    ts.ScriptKind.TSX,
  )
  const problems: { offset: number; message: string }[] = []
  const report = (node: ts.Node, message: string | undefined) => {
    if (message) problems.push({ offset: node.getStart(sf), message })
  }

  /** `prop` with a value that may be a string, a responsive array/object or a nested style object. */
  const checkValue = (prop: string, node: ts.Node | undefined): void => {
    if (!node) return
    if (ts.isJsxExpression(node)) return checkValue(prop, node.expression)
    const text = stringValue(node)
    if (text !== undefined) {
      return report(node, checkStyleValue(system, custom, prop, text))
    }
    if (ts.isArrayLiteralExpression(node)) {
      node.elements.forEach((el) => checkValue(prop, el))
    } else if (ts.isObjectLiteralExpression(node)) {
      // `{ base: "sm", md: "lg" }` keeps the prop; a style object (css,
      // _hover) has props as keys
      const nested = prop === "css" || CONDITION_KEY.test(prop)
      for (const p of node.properties) {
        if (!ts.isPropertyAssignment(p)) continue
        const key = propName(p.name)
        if (key === undefined) continue
        if (nested) checkObjectEntry(key, p.initializer)
        else if (CONDITION_KEY.test(key)) checkValue(prop, p.initializer)
      }
    }
  }

  const checkObjectEntry = (key: string, value: ts.Node) => {
    if (CONDITION_KEY.test(key) || key === "css") return checkValue(key, value)
    if (key.startsWith("--"))
      return report(value, checkStyleValue(system, custom, key, ""))
    if (system.isStyleProp(key)) checkValue(key, value)
  }

  const visit = (node: ts.Node) => {
    if (ts.isJsxAttribute(node)) {
      const name = node.name.getText(sf)
      if (
        name === "css" ||
        CONDITION_KEY.test(name) ||
        name.startsWith("--") ||
        system.isStyleProp(name)
      ) {
        checkValue(name, node.initializer)
      }
    } else if (
      ts.isPropertyAssignment(node) &&
      !ts.isJsxAttributes(node.parent)
    ) {
      const key = propName(node.name)
      // Style keys in objects: recipes, css, chart series (`color`)
      if (
        key &&
        (system.isStyleProp(key) || key.startsWith("--")) &&
        !CONDITION_KEY.test(key)
      ) {
        const value = stringValue(node.initializer)
        if (value !== undefined || key.startsWith("--")) {
          report(
            node.initializer,
            checkStyleValue(system, custom, key, value ?? ""),
          )
        }
      }
    } else if (
      ts.isCallExpression(node) &&
      ts.isPropertyAccessExpression(node.expression) &&
      node.expression.name.text === "color" &&
      node.arguments.length === 1
    ) {
      // chart.color("teal.solid")
      const value = stringValue(node.arguments[0])
      if (value !== undefined) {
        report(
          node.arguments[0],
          checkStyleValue(system, custom, "color", value),
        )
      }
    }

    if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) {
      for (const m of node.text.matchAll(/\{([a-zA-Z]+(?:\.[\w/-]+)+)\}/g)) {
        if (!system.hasToken(m[1]) && !custom.has(m[1])) {
          report(node, `unknown token reference "{${m[1]}}"`)
        }
      }
      for (const m of node.text.matchAll(/var\((--[\w-]+)/g)) {
        if (!m[1].startsWith("--io-")) {
          report(node, `custom CSS variable "${m[1]}": use a theme token`)
        }
      }
    }
    ts.forEachChild(node, visit)
  }
  visit(sf)
  return problems
}

/** Line (1-based) of an offset in a text. */
export function lineOf(text: string, offset: number): number {
  return text.slice(0, offset).split("\n").length
}

/** Inline spans that read like props: `bg="bg.subtle"`, `Container maxW="lg"`. */
export function inlineAttributes(code: string): string | undefined {
  const m = code.match(
    /^(?:([A-Z][\w.]*)\s+)?((?:[\w-]+=(?:"[^"]*"|\{.*\})\s*)+)$/,
  )
  if (!m) return undefined
  return `<${m[1] ?? "X"} ${m[2]} />`
}

/** PascalCase names in inline code: `Field.HelperText`, `Container`. */
export function inlineComponentNames(code: string): string[] {
  const names: string[] = []
  for (const m of code.matchAll(
    /(?:^|[\s<(`])<?([A-Z][a-z][A-Za-z0-9]*)(?:\.([A-Z][A-Za-z0-9]*))?/g,
  )) {
    names.push(m[2] ? `${m[1]}.${m[2]}` : m[1])
  }
  return names
}

export function repoRoot(from: string): string {
  return resolve(from, "..", "..", "..")
}

export function readText(path: string): string {
  return readFileSync(path, "utf-8").replace(/\r\n/g, "\n")
}
