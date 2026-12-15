// @vitest-environment node
/**
 * The code in the skills that comes from the MCP data must be the same as the
 * data: every generated example is the example that `get_component_example`
 * returns, every generated table lists the examples that exist, every snippet
 * diff starts from the snippet that `get_snippet` returns, and there is no
 * hand-written chart code. See `skills/scripts/examples.ts`.
 *
 * When this fails: run `pnpm skills:generate` (after `pnpm www
 * generate:examples` and `generate:composition` when the examples or the
 * snippets changed), or fix what the message names.
 */
import { readFileSync, readdirSync } from "node:fs"
import { join } from "node:path"
import { fileURLToPath } from "node:url"
import { describe, expect, test } from "vitest"
import {
  CHART_CODE,
  type ExampleEntry,
  type SkillData,
  generateMarkdown,
  repoData,
} from "../scripts/examples.ts"

const root = fileURLToPath(new URL("../../", import.meta.url))
const skillsDir = join(root, "skills")
const data = repoData(root)

const skillFiles = readdirSync(skillsDir, { recursive: true, encoding: "utf8" })
  .filter((file) => file.endsWith(".md"))
  .map((file) => ({
    name: `skills/${file.split("\\").join("/")}`,
    text: readFileSync(join(skillsDir, file), "utf-8").replace(/\r\n/g, "\n"),
  }))

/** The first line where two texts differ (1-based). */
function firstDifference(a: string, b: string): number {
  const left = a.split("\n")
  const right = b.split("\n")
  const max = Math.max(left.length, right.length)
  for (let i = 0; i < max; i++) if (left[i] !== right[i]) return i + 1
  return 0
}

async function problemsOf(name: string, text: string, source: SkillData) {
  const result = await generateMarkdown(text, source, root)
  const problems = result.problems.map((p) => `${name}:${p.line}: ${p.message}`)
  // A problem stops the generation of that part: report it, not the diff
  if (problems.length === 0 && result.text !== text) {
    problems.push(
      `${name}:${firstDifference(text, result.text)}: differs from the examples and snippets of the MCP data; run \`pnpm skills:generate\``,
    )
  }
  return problems
}

describe("skills", () => {
  test("have generated examples", () => {
    const markers = skillFiles.flatMap(({ text }) =>
      text.match(/<!-- example [a-z0-9-]+ from get_component_example/g),
    )
    expect(markers.length).toBeGreaterThanOrEqual(8)
  })

  test("are the same as the examples and snippets of the MCP data", async () => {
    const problems = (
      await Promise.all(
        skillFiles.map(({ name, text }) => problemsOf(name, text, data)),
      )
    ).flat()
    expect(problems).toEqual([])
  }, 60_000)
})

describe("the check catches drift (fixture)", () => {
  const example: ExampleEntry = {
    name: "bar-chart-basic",
    importPaths: [
      'import { Chart, useChart } from "@iodis-ui/charts"',
      'import { Bar, BarChart } from "recharts"',
    ],
    content: [
      '"use client"',
      "export const BarChartBasic = () => {",
      '  const chart = useChart({ data: [{ a: 1 }], series: [{ name: "a" }] })',
      "  return (",
      '    <Chart.Root maxH="sm" chart={chart}>',
      "      <BarChart data={chart.data} responsive>",
      '        <Bar dataKey={chart.key("a")} />',
      "      </BarChart>",
      "    </Chart.Root>",
      "  )",
      "}",
    ].join("\n"),
  }
  const fixtureData: SkillData = {
    async examples(component) {
      if (component !== "bar-chart") throw new Error(`no ${component}`)
      return [example]
    },
    async snippet() {
      return '"use client"\n\nexport const Provider = () => null'
    },
  }
  const marker =
    '<!-- example bar-chart-basic from get_component_example("bar-chart"); generated, do not edit -->'

  async function generated(): Promise<string> {
    const text = `# Charts\n\n${marker}\n\n\`\`\`tsx\n\`\`\`\n`
    return (await generateMarkdown(text, fixtureData, root)).text
  }

  test("a generated example passes", async () => {
    const text = await generated()
    expect(text).toContain("<BarChart data={chart.data} responsive>")
    expect(await problemsOf("fixture.md", text, fixtureData)).toEqual([])
  })

  test("an edited example fails", async () => {
    const text = (await generated()).replace(
      "<BarChart data={chart.data} responsive>",
      "<BarChart data={chart.data}>",
    )
    const problems = await problemsOf("fixture.md", text, fixtureData)
    expect(problems).toHaveLength(1)
    expect(problems[0]).toMatch(/^fixture\.md:\d+: differs from the examples/)
  })

  test("an example that does not exist fails", async () => {
    const text = `${marker.replace("bar-chart-basic", "bar-chart-gone")}\n\n\`\`\`tsx\n\`\`\`\n`
    expect(await problemsOf("fixture.md", text, fixtureData)).toEqual([
      'fixture.md:1: get_component_example("bar-chart") has no example "bar-chart-gone"',
    ])
  })

  test("hand-written chart code fails", async () => {
    const text = [
      "# Charts",
      "",
      "```tsx",
      "<Chart.Root chart={chart}>",
      "  <LineChart data={chart.data} />",
      "</Chart.Root>",
      "```",
      "",
    ].join("\n")
    const problems = await problemsOf("fixture.md", text, fixtureData)
    expect(problems).toHaveLength(1)
    expect(problems[0]).toMatch(/^fixture\.md:3: hand-written chart code/)
  })

  test("a snippet diff that does not start from the snippet fails", async () => {
    const diff = (body: string) =>
      [
        '<!-- diff against the provider snippet (get_snippet("provider")); checked by the tests -->',
        "",
        "```diff",
        body,
        "```",
        "",
      ].join("\n")
    const good = diff(
      ' "use client"\n\n-export const Provider = () => null\n+export const Provider = () => 1',
    )
    const bad = diff(' "use client"\n\n+export const Provider = () => 1')
    expect(await problemsOf("fixture.md", good, fixtureData)).toEqual([])
    const problems = await problemsOf("fixture.md", bad, fixtureData)
    expect(problems).toHaveLength(1)
    expect(problems[0]).toMatch(/does not start from the provider snippet/)
  })

  test("the chart pattern covers the Recharts charts and the IodisUI charts", () => {
    for (const code of [
      "<Chart.Root",
      "<BarList.Root",
      "<BarSegment.Root",
      "<AreaChart",
      "<RadialBarChart",
      "<ComposedChart",
    ]) {
      expect(code).toMatch(CHART_CODE)
    }
    expect("<Chart.Tooltip />").not.toMatch(CHART_CODE)
  })
})
