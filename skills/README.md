# IodisUI Skills

Claude Code skills for working with IodisUI. Each skill activates automatically
based on what you ask, so you don't need to name them explicitly.

Both skills start with the same rule: components are imported only from
`@iodis-ui/react` (charts from `@iodis-ui/charts`), the app is wrapped in
`IodisProvider`, the style factory is `iodis` (`iodis.div`) and CSS variables
are `--io-*`.

Then five rules for every task:

1. The Provider, the Toaster and the color mode come from
   `npx @iodis-ui/cli snippet add provider` (offline), never written by hand;
   `toaster` only when the app shows toasts. Only without a shell: MCP
   `get_snippet`, files written without any change.
2. No guessed APIs: the model looks at the example of a component
   (`get_component_example`, which also lists the props of every part) and calls
   `get_component_props` for anything the example does not show.
3. For theme tasks, the model reads `references/theming.md` first.
4. Charts start from an example of `get_component_example` and keep `responsive`
   on every Recharts chart.
5. A part of a component is colored with `colorPalette` or a slot recipe, not
   with custom CSS variables.

## Skills

### `iodis-ui-builder`

The primary skill. Covers building UI components, project setup, theming, and
charts.

**Triggers on:**

- Building components, pages, forms, dashboards, navbars, cards, layouts
- Installing or configuring IodisUI in a new or existing project
- Setting up the Provider, Toaster and color mode from snippets, fixing provider
  issues
- Theming: brand colors, design tokens, semantic tokens, dark mode, recipes,
  slot recipes, typegen
- Charts: bar charts, area charts, line charts, pie/donut, `BarList`,
  `BarSegment`

**Examples:** _"make me a login form"_, _"build a stats dashboard"_, _"add Iodis
to my Next.js app"_, _"add my brand colors"_, _"show me a line chart"_

**Reference files** (loaded on demand):

| File                                    | Contents                                                                                       |
| --------------------------------------- | ---------------------------------------------------------------------------------------------- |
| `references/theming.md`                 | `defineConfig`, `createSystem`, tokens, semantic tokens, recipes, slot recipes, typegen, eject |
| `references/charts.md`                  | `useChart`, `BarList`, `BarSegment`, `Chart.Root` + Recharts, tooltips, legends, gradients     |
| `references/component-decision-tree.md` | When to use each component, covering all ~114 IodisUI components with head-to-head comparisons |

---

### `iodis-ui-refactor`

Reviews existing code for issues and/or converts, improves it using current
IodisUI patterns.

**Triggers on:**

- Reviewing code: "is this correct", "what's wrong with this", "review my
  component"
- Refactoring or converting: "refactor this", "convert from Tailwind", "clean
  this up", "iodis-ify this"
- Checking for outdated patterns that IodisUI does not support, wrong prop
  names, accessibility issues, hardcoded colors

**Examples:** _"review my card component"_, _"convert this Tailwind layout to
Iodis"_, _"what's wrong with this form?", "clean up this component"_

**Output modes:**

- **Review only** → structured critique: Critical issues / Improvements /
  Optional suggestions
- **Refactor** → rewritten code + what changed + suggestions
- **Both** → critique first, then rewritten code

---

## Structure

```
skills/
├── README.md
├── iodis-ui-builder/
│   ├── SKILL.md
│   └── references/
│       ├── theming.md
│       ├── charts.md
│       └── component-decision-tree.md
├── iodis-ui-refactor/
│   └── SKILL.md
├── scripts/            # generates the examples in the skills (not copied)
└── __tests__/          # checks the code in the skills (not copied)
```

## Tests

`skills/__tests__/skill-code.test.ts` (part of `pnpm test`) checks the code in
every Markdown file of the skills against the current packages:

- every ` ```ts ` / ` ```tsx ` block type-checks (tsgo) against
  `@iodis-ui/react` and `@iodis-ui/charts`, with the snippets as
  `@/components/ui/*`. A component, part or prop that does not exist fails. A
  block without `import` is a fragment: the components it uses are imported for
  it;
- every style value in the blocks and in inline code (`` `bg="bg.subtle"` ``) is
  a token of `defaultSystem` or of the theme example in the same file (style
  props accept any string, so the type check alone does not catch
  ~~`maxW="container.lg"`~~); custom CSS variables fail;
- every component named in inline code (`` `Field.HelperText` ``) is exported. A
  name that is wrong on purpose (an outdated API) is struck through:
  ``~~`Field.HelpText`~~``.

Use a ` ```bash `, ` ```diff ` or plain block for code that is not IodisUI code.

`skills/__tests__/skill-examples.test.ts` checks that the skills and the MCP
server have one source:

- a code block after
  `<!-- example <name> from get_component_example("<component>"); generated, do not edit -->`
  is that example, as `get_component_example` returns it (from
  `apps/compositions/src/examples`). Write the marker and an empty ` ```tsx `
  block, then run `pnpm skills:generate`; `pnpm www build` runs it too;
- the table after `<!-- examples of get_component_example: ... -->` lists every
  example of those components;
- a ` ```diff ` block after
  `<!-- diff against the <id> snippet (get_snippet("<id>")); checked by the tests -->`
  starts from that snippet;
- chart code (`Chart.Root`, `BarList.Root`, `BarSegment.Root`, a Recharts chart)
  is only allowed in generated blocks.

The generator is `skills/scripts/generate.ts` (`skills/scripts/examples.ts`).
Examples are changed in `apps/compositions/src/examples`, never in the skills.

## Installation

The skills are plain Markdown and need no network access. Copy them into the
`.claude/skills/` folder of your project:

```bash
mkdir -p .claude/skills
cp -r <path-to-iodis-ui>/skills/iodis-ui-builder <path-to-iodis-ui>/skills/iodis-ui-refactor .claude/skills/
```
