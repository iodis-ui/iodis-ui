# IodisUI Skills

Claude Code skills for working with IodisUI. Each skill activates automatically
based on what you ask, so you don't need to name them explicitly.

Both skills start with the same rule: components are imported only from
`@iodis-ui/react` (charts from `@iodis-ui/charts`), the app is wrapped in
`IodisProvider`, the style factory is `iodis` (`iodis.div`) and CSS variables
are `--io-*`.

## Skills

### `iodis-ui-builder`

The primary skill. Covers building UI components, project setup, theming, and
charts.

**Triggers on:**

- Building components, pages, forms, dashboards, navbars, cards, layouts
- Installing or configuring IodisUI in a new or existing project
- Setting up IodisProvider, running CLI snippets, fixing provider issues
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
└── iodis-ui-refactor/
    └── SKILL.md
```

## Installation

The skills are plain Markdown and need no network access. Copy them into the
`.claude/skills/` folder of your project:

```bash
mkdir -p .claude/skills
cp -r <path-to-iodis-ui>/skills/iodis-ui-builder <path-to-iodis-ui>/skills/iodis-ui-refactor .claude/skills/
```
