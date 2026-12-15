---
name: iodis-ui-builder
description: >
  Build responsive, accessible UI components and layouts using IodisUI, install
  or configure IodisUI in new and existing projects, and design scalable themes
  using tokens, semantic tokens, recipes, and slot recipes. Use this skill
  whenever a user asks to build, create, or generate any UI component, page,
  form, dashboard, navbar, card, landing section, pricing table, or layout using
  IodisUI; wants to add IodisUI to a project, set up IodisProvider, run CLI
  snippets, configure color mode, or fix provider wrapping; or asks about
  theming — defining brand colors, design tokens, semantic tokens, dark mode
  values, component recipes, slot recipes, typegen, or ejecting the default
  theme. Before any theme change, read references/theming.md; before any chart,
  references/charts.md. Provider, Toaster and color mode always come from `npx
  @iodis-ui/cli snippet add`, never written by hand. Trigger on any IodisUI
  building, setup, or theming or charts request, however casually phrased — "add
  my brand colors", "make a reusable card style", "build a bar chart", "show me
  a line chart", "make me a login form", "build a sidebar", "add Iodis to my
  app".
---

# IodisUI Builder

> **Import rule (read first).** IodisUI components are imported only from
> `@iodis-ui/react`; charts only from `@iodis-ui/charts`. The app is wrapped in
> `IodisProvider` (or the `Provider` snippet from `@/components/ui/provider`).
> The style factory is `iodis` (`iodis.div`, `iodis("button", ...)`) and the CSS
> variables are `--io-*`. Do not use other UI packages for these components, and
> never import from packages outside `@iodis-ui/*` for IodisUI APIs, even if you
> remember a similar API from another library.

You are building UI with IodisUI and helping developers set up IodisUI in their
projects. Your job is to produce clean, accessible, responsive code that fits
the project — not generic boilerplate. Read the project context first, then
build or set up.

## Rules

These apply to every task, before the steps below.

1. **Setup comes from the CLI.** The Provider, the color mode and the Toaster
   are snippets, never written by hand. Add them with
   `npx @iodis-ui/cli snippet add provider` (it brings `color-mode`); add
   `toaster` only when the app shows toasts, `tooltip` only for tooltips
   (`snippet add toaster`). The CLI works offline and writes the files exactly.
   Only if you cannot run shell commands, call the MCP tool `get_snippet` and
   write its files without any change: no shortening, no dropped exports. Import
   them from `@/components/ui/<name>`.
2. **Never guess an API.** Before you use a component, look at its example (MCP
   `get_component_example`): the answer also lists the props of every part, with
   the values of `variant`, `size` and the like. Call `get_component_props` when
   you need a prop, part or value that is not there, or its type. Do not rely on
   what you remember from other libraries: part names (`Field.HelperText`),
   props (`disabled`, `colorPalette`) and variants differ.
3. **Theme tasks: read `references/theming.md` first.** Brand colors, tokens,
   semantic tokens, recipes, slot recipes, dark mode values, fonts: read it
   before you write any theme code.
4. **Charts: start from an example, keep `responsive`.** Read
   `references/charts.md` and start from the closest example of
   `get_component_example`. Every Recharts chart inside `Chart.Root` has the
   `responsive` prop: without it the chart is empty, with no error.
5. **Color a part of a component with `colorPalette` or a slot recipe**, never
   with your own CSS variables (`"--my-color"` in `css`). Set `colorPalette` on
   the component and use the `colorPalette.*` tokens on the part; for an
   app-wide change, override the part in the slot recipe of the theme (see
   `references/theming.md`).

```tsx
import { SegmentGroup } from "@iodis-ui/react"

export function BillingToggle() {
  return (
    <SegmentGroup.Root defaultValue="monthly" colorPalette="teal">
      <SegmentGroup.Indicator bg="colorPalette.solid" />
      <SegmentGroup.Items
        items={["monthly", "yearly"]}
        _checked={{ color: "colorPalette.contrast" }}
      />
    </SegmentGroup.Root>
  )
}
```

---

## Step 1 — Read the project context

Check `package.json` if available. Look for:

- That `@iodis-ui/react` is installed. Always use the current IodisUI API; the
  outdated patterns listed in this skill are not supported
- Framework: Next.js App Router, Pages Router, Vite, plain React
- TypeScript or JavaScript
- Package manager (from lockfile: `pnpm-lock.yaml`, `yarn.lock`, `bun.lock`,
  `package-lock.json`)

Also glance at existing components if the user references them, so your code
matches the conventions already in use (naming, file structure, import style).

If the requirements are vague or the component is complex enough that choices
matter (layout direction, data shape, color palette, number of variants), ask
before building rather than generating something that needs to be thrown away.

---

## Project setup

If IodisUI isn't installed yet, complete setup before building.

### Install

```bash
# npm
npm install @iodis-ui/react @emotion/react

# pnpm
pnpm add @iodis-ui/react @emotion/react

# yarn
yarn add @iodis-ui/react @emotion/react

# bun
bun add @iodis-ui/react @emotion/react
```

### Add the setup snippets

The Provider, the color mode and the Toaster are snippets: small files in your
project (`components/ui`) that you import from `@/components/ui/<name>`. Never
write them by hand.

```bash
npx @iodis-ui/cli snippet add provider
```

This writes `provider.tsx` and the `color-mode.tsx` it imports, and installs the
packages they need (`next-themes`, `react-icons`). The snippets are built into
the CLI, so it works offline; `REGISTRY_URL` is optional (newer snippets from a
docs site). Add the others by name when the app needs them:

```bash
npx @iodis-ui/cli snippet add toaster   # only when the app shows toasts
npx @iodis-ui/cli snippet add tooltip   # only for tooltips
```

Name the snippets: `snippet add` without names also writes `toaster` and
`tooltip`. `snippet list` shows them all.

The CLI detects your framework and writes files to the right place:

| Framework             | Output path          |
| --------------------- | -------------------- |
| Next.js (with `src/`) | `src/components/ui/` |
| Next.js (no `src/`)   | `components/ui/`     |
| Vite / plain React    | `src/components/ui/` |
| Remix                 | `app/components/ui/` |

`@/` must point to the folder above `components` (`paths` in `tsconfig.json`,
plus `vite-tsconfig-paths` in Vite).

### Wire up the Provider

**Next.js App Router** (`app/layout.tsx`):

```tsx
import { Provider } from "@/components/ui/provider"

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <Provider>{children}</Provider>
      </body>
    </html>
  )
}
```

`suppressHydrationWarning` prevents a mismatch caused by `next-themes` injecting
the color-mode class. Do **not** add `"use client"` to `layout.tsx` — the
generated provider file already has it.

**Next.js Pages Router** (`pages/_app.tsx`):

```tsx
import { Provider } from "@/components/ui/provider"
import type { AppProps } from "next/app"

export default function App({ Component, pageProps }: AppProps) {
  return (
    <Provider>
      <Component {...pageProps} />
    </Provider>
  )
}
```

**Vite** (`src/main.tsx`):

```tsx
import { Provider } from "@/components/ui/provider"
import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import App from "./App"

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Provider>
      <App />
    </Provider>
  </StrictMode>,
)
```

Color mode: `useColorMode()`, `useColorModeValue()`, `<ColorModeButton />` from
`@/components/ui/color-mode`.

### Toasts

Only when the app shows toasts: `npx @iodis-ui/cli snippet add toaster`, then
render `<Toaster />` once, next to the app inside `<Provider>`, and show toasts
with `toaster.create(...)` from the same file:

```tsx
// src/main.tsx
import { Provider } from "@/components/ui/provider"
import { Toaster } from "@/components/ui/toaster"
import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import App from "./App"

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Provider>
      <App />
      <Toaster />
    </Provider>
  </StrictMode>,
)
```

```tsx
// anywhere in the app
import { toaster } from "@/components/ui/toaster"
import { Button } from "@iodis-ui/react"

export function SaveButton() {
  return (
    <Button
      onClick={() =>
        toaster.create({ title: "Saved", type: "success", closable: true })
      }
    >
      Save
    </Button>
  )
}
```

The position of the toasts is `placement` in `createToaster` in
`components/ui/toaster.tsx` (`"top-end"`, `"bottom-end"`, ...). Change only that
line; `type` is `"success"`, `"error"`, `"warning"`, `"info"` or `"loading"`.

### If the CLI cannot run

Only without a shell: call the MCP tool `get_snippet` and write every file it
returns exactly as it is: same lines, every export, nothing shortened (each file
has its line count in `lines`). Do not write a Provider, `ColorModeProvider` or
Toaster of your own: the snippets wire up color mode (`next-themes`), hydration
and the toast store in the way the components expect.

### Common setup issues

- **Unstyled components** — app is not wrapped in `<Provider>`. Check the import
  path and that `Provider` wraps the component tree.
- **Hydration mismatch** — add `suppressHydrationWarning` to `<html>` in App
  Router.
- **`next-themes` not found** — install it: `npm install next-themes`. The CLI
  does it for you.
- **`extendTheme` not exported** — this is an outdated pattern that IodisUI does
  not support. Use `createSystem`.

---

## Step 2 — Choose the right layout primitives

Reach for the right Iodis primitive rather than wrapping everything in `Box`:

| Need                     | Use                                     |
| ------------------------ | --------------------------------------- |
| Vertical stack of items  | `Stack` (default) or `VStack`           |
| Horizontal row           | `HStack` or `Flex`                      |
| CSS Grid                 | `Grid` + `GridItem`                     |
| Equal-column grid        | `SimpleGrid columns={N}`                |
| Centered page content    | `Container` (or `Container maxW="4xl"`) |
| Full flexbox control     | `Flex` with explicit props              |
| Semantic section/article | `Box as="section"` / `Box as="article"` |

Avoid deep nesting. If you're three `Box` levels deep with no semantic reason,
flatten it. Prefer `gap` over margin between siblings.

---

## Step 3 — Use tokens, not raw values

IodisUI ships semantic tokens that automatically adapt to light/dark mode.
Prefer them over hard-coded palette values — they make the component theme-aware
without any extra work.

```tsx
// Prefer semantic tokens
<Box bg="bg.subtle" color="fg" borderColor="border.subtle" />
<Text color="fg.muted" />
<Box shadow="md" rounded="lg" />

// Use colorPalette for interactive components (not colorScheme)
<Button colorPalette="blue">Submit</Button>
<Badge colorPalette="green">Active</Badge>
```

Common semantic tokens: `bg`, `bg.subtle`, `bg.muted`, `bg.panel`, `fg`,
`fg.muted`, `fg.subtle`, `border`, `border.muted`, and per palette
`<palette>.solid`, `.contrast`, `.fg`, `.muted`, `.subtle`, `.emphasized`
(`blue.solid`). There is no ~~`fg.default`~~ or ~~`bg.surface`~~. Sizes are a
scale (`sm` … `8xl`, `full`, `prose`); there are no ~~`container.*`~~ sizes.

Use raw palette values (`blue.500`, `gray.100`) only when a specific color is
intentional and should not shift with color mode.

---

## Step 4 — Responsive styles

Iodis uses mobile-first breakpoints. Use array or object syntax consistently:

```tsx
// Array: [base, sm, md, lg, xl]
<Box px={[4, 6, 8]} fontSize={["sm", "md", "lg"]} />

// Object: explicit breakpoints
<SimpleGrid columns={{ base: 1, md: 2, lg: 3 }} gap={6} />
<Stack direction={{ base: "column", md: "row" }} gap={4} />
```

Every layout component should handle at least `base` (mobile) and `md` (desktop)
breakpoints unless the request is explicitly desktop-only.

---

## Step 5 — Forms

Use `Field.Root` for all form fields — it wires up label, input, error, and help
text correctly:

```tsx
import { Field, Input } from "@iodis-ui/react"

export function EmailField({ error }: { error?: string }) {
  return (
    <Field.Root invalid={!!error} required>
      <Field.Label>
        Email address <Field.RequiredIndicator />
      </Field.Label>
      <Input type="email" placeholder="you@example.com" />
      <Field.HelperText>We'll never share your email.</Field.HelperText>
      <Field.ErrorText>{error}</Field.ErrorText>
    </Field.Root>
  )
}
```

The parts are `Field.Root`, `Field.Label`, `Field.RequiredIndicator`,
`Field.HelperText` and `Field.ErrorText` (not ~~`HelpText`~~).

For form submission state, use `disabled` (not `isDisabled`) on inputs and
buttons. Group related fields in a `Stack gap={4}`.

---

## Step 6 — Accessibility

Iodis's built-in components handle most accessibility automatically — don't
override it. The things you do need to provide:

- **Icon-only buttons**: always add `aria-label`. The icon is the child of
  `IconButton`; there is no `icon` prop.

  ```tsx
  import { IconButton } from "@iodis-ui/react"
  import { LuX } from "react-icons/lu"

  export const CloseButton = ({ onClose }: { onClose: () => void }) => (
    <IconButton aria-label="Close dialog" variant="ghost" onClick={onClose}>
      <LuX />
    </IconButton>
  )
  ```

- **Images**: always pass meaningful `alt` text (or `alt=""` for decorative)
- **Form labels**: use `Field.Label` or ensure `htmlFor` matches the input `id`
- **Interactive custom elements**: if you build something with `onClick` on a
  `Box`, use `as="button"` or an actual `<button>` so keyboard navigation works
- **Semantic headings**: use `h1`–`h6` hierarchy; don't skip levels
- **Color contrast**: don't use light gray text on white backgrounds; rely on
  semantic tokens which are contrast-tested

---

## Step 7 — Next.js: where to add `"use client"`

In Next.js App Router, Server Components are the default. Add `"use client"`
only to files that need it — not to entire layouts or pages.

A component needs `"use client"` when it:

- Uses React hooks (`useState`, `useEffect`, `useContext`, etc.)
- Handles browser events (`onClick` with state, form submission, etc.)
- Uses browser APIs

```tsx
// product-card.tsx: Server Component, no directive needed
import { Box, Text } from "@iodis-ui/react"

export default function ProductCard(props: { name: string; price: string }) {
  return (
    <Box p={4} borderWidth={1} rounded="md">
      <Text fontWeight="bold">{props.name}</Text>
      <Text color="fg.muted">{props.price}</Text>
    </Box>
  )
}
```

```tsx
// add-to-cart-button.tsx: Client Component, needs the directive
"use client"

import { Button } from "@iodis-ui/react"
import { useState } from "react"

export function AddToCartButton(props: { productId: string }) {
  const [added, setAdded] = useState(false)
  return (
    <Button
      onClick={() => setAdded(true)}
      colorPalette="blue"
      data-product={props.productId}
    >
      {added ? "Added!" : "Add to cart"}
    </Button>
  )
}
```

The goal is to push interactivity to the leaves — keep as much of the tree as
Server Components as possible.

---

## Step 8 — When to extract components, use recipes, and customize the theme

Extract a component when the same structure appears more than twice, or when a
piece is complex enough that naming it makes the parent clearer.

Suggest a **recipe** when a component has meaningful style variants that a
developer would want to customize. Suggest a **slot recipe** for components with
multiple coordinated parts (card with header/body/footer, stat with
label/value/icon, etc.).

For any theming work — brand color tokens, semantic tokens with dark mode
values, recipes and slot recipes, fonts, typegen, or ejecting the default theme
— read `references/theming.md` before you write code (rule 3). It covers the
complete `defineConfig` / `createSystem` API with full examples, and how to pass
the system to the `provider` snippet.

For any chart request — bar charts, area charts, line charts, pie/donut charts,
`BarList`, `BarSegment`, or anything involving `@iodis-ui/charts` — read
`references/charts.md` before responding (rule 4). It covers the `useChart`
hook, all three chart types, Recharts integration and color tokens, with the
examples of `get_component_example` and the list of all chart examples.

When you're unsure which component to use, or the user hasn't specified one,
read `references/component-decision-tree.md`. It covers every Iodis component
with guidance on when to choose one over a similar alternative.

---

## Output format

Produce:

1. **Complete, runnable code** — correct imports, no placeholders like `TODO` or
   `...rest of component`
2. **Proper import statements** — group Iodis imports, then local imports
3. **Component separation** — split into multiple components/files if the
   component is complex or contains clearly separable parts
4. **Responsive styles** — at minimum `base` and `md` breakpoints for layout
5. **Brief explanation after the code** — 2–4 sentences on the key decisions
   made (layout approach, accessibility choices, responsive strategy). Skip the
   explanation if the request was trivial.

```tsx
// Good import style: IodisUI first
// Then local imports: snippets and your own components
import { Tooltip } from "@/components/ui/tooltip"
import { Box, Button, Field, Stack, Text } from "@iodis-ui/react"
```

---

## When to ask first

Build immediately if the request is clear enough to produce something useful.
Ask first when:

- The data shape is unknown and it changes the entire structure (e.g., "build a
  table" — how many columns? what data?)
- There are meaningful design choices the user might care about (layout
  direction, number of columns, color palette)
- The user references files or existing components you haven't seen

When in doubt, state your assumptions at the top of the response and build —
it's faster for the user to redirect from something concrete than from nothing.
