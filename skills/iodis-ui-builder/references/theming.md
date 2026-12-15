# IodisUI Theming Reference

Use the IodisUI theming API: `defineConfig`, `createSystem`, `defineRecipe` and
`defineSlotRecipe`, all imported from `@iodis-ui/react`. Outdated patterns such
as `extendTheme`, `styleConfig` and `multiStyleConfig` are not supported by
IodisUI; never generate them.

Before starting, check `package.json` for `@iodis-ui/react` and look for an
existing theme file (`theme.ts`, `system.ts`) to understand what's already
defined. Call the MCP tool `get_theme` (or `customize_theme`) to see the
built-in tokens before you add or reference one.

Clarify scope when needed:

- **Full design system** — tokens, semantic tokens, and component recipes from
  scratch
- **Partial update** — adding or changing specific tokens or recipes
- **Single recipe** — one component's styles with variants
- **Typegen only** — running `@iodis-ui/cli typegen` after custom additions

If the user says "add my brand colors" without specifying the colors, ask first.
A partial answer is worse than pausing to clarify.

---

## System setup: `defineConfig` and `createSystem`

All theming in IodisUI starts with `createSystem`. Use `defineConfig` to author
customizations, then merge with `defaultConfig`:

```ts
// theme.ts
import { createSystem, defaultConfig, defineConfig } from "@iodis-ui/react"

const config = defineConfig({
  theme: {
    tokens: {
      /* ... */
    },
    semanticTokens: {
      /* ... */
    },
    recipes: {
      /* ... */
    },
    slotRecipes: {
      /* ... */
    },
  },
})

export const system = createSystem(defaultConfig, config)
```

Pass `system` to the Provider. The Provider is the `provider` snippet
(`npx @iodis-ui/cli snippet add provider`), never a file you write by hand. In
the generated `components/ui/provider.tsx`, change only the system it passes:

<!-- diff against the provider snippet (get_snippet("provider")); checked by the tests -->

```diff
 "use client"

-import { IodisProvider, defaultSystem } from "@iodis-ui/react"
+import { IodisProvider } from "@iodis-ui/react"
+import { system } from "@/theme"
 import {
   ColorModeProvider,
   type ColorModeProviderProps,
 } from "./color-mode"

 export function Provider(props: ColorModeProviderProps) {
   return (
-    <IodisProvider value={defaultSystem}>
+    <IodisProvider value={system}>
       <ColorModeProvider {...props} />
     </IodisProvider>
   )
 }
```

Keep `ColorModeProvider`: dark mode values of semantic tokens (`_dark`) only
work with it.

---

## Tokens

Tokens are the raw, concrete values in your design system — the foundation
everything else references.

```ts
import { defineConfig } from "@iodis-ui/react"

export const tokensConfig = defineConfig({
  theme: {
    tokens: {
      colors: {
        brand: {
          50: { value: "#eff6ff" },
          100: { value: "#dbeafe" },
          200: { value: "#bfdbfe" },
          300: { value: "#93c5fd" },
          400: { value: "#60a5fa" },
          500: { value: "#3b82f6" },
          600: { value: "#2563eb" },
          700: { value: "#1d4ed8" },
          800: { value: "#1e40af" },
          900: { value: "#1e3a8a" },
          950: { value: "#172554" },
        },
      },
      fonts: {
        heading: { value: "Inter, system-ui, sans-serif" },
        body: { value: "Inter, system-ui, sans-serif" },
        mono: { value: "'JetBrains Mono', monospace" },
      },
      radii: {
        card: { value: "0.75rem" },
      },
    },
  },
})
```

Define every step of a palette (`50` … `950`): the semantic tokens below
reference them, and a reference to a missing step resolves to nothing. Add new
keys for single values (`radii.card`) instead of redefining the built-in scales
(`sm`, `md`, `lg`), which all components use.

---

## Semantic tokens

Semantic tokens reference base tokens and assign _meaning_ to them. Their key
feature: different values per color mode, making dark mode automatic.

To use a brand palette as `colorPalette="brand"`, define the same semantic
tokens that every built-in palette has: `solid`, `contrast`, `fg`, `muted`,
`subtle`, `emphasized` and `focusRing`. Components read these through
`colorPalette.*`.

```ts
import { defineConfig } from "@iodis-ui/react"

export const semanticTokensConfig = defineConfig({
  theme: {
    semanticTokens: {
      colors: {
        brand: {
          solid: { value: "{colors.brand.600}" },
          contrast: { value: "white" },
          fg: {
            value: {
              _light: "{colors.brand.700}",
              _dark: "{colors.brand.300}",
            },
          },
          muted: {
            value: {
              _light: "{colors.brand.100}",
              _dark: "{colors.brand.900}",
            },
          },
          subtle: {
            value: { _light: "{colors.brand.50}", _dark: "{colors.brand.950}" },
          },
          emphasized: {
            value: {
              _light: "{colors.brand.200}",
              _dark: "{colors.brand.800}",
            },
          },
          focusRing: { value: "{colors.brand.500}" },
        },
      },
    },
  },
})
```

Then `<Button colorPalette="brand">`, `<Badge colorPalette="brand">` and
`bg="brand.subtle"` work like the built-in palettes. Merge both configs into one
system: `createSystem(defaultConfig, tokensConfig, semanticTokensConfig)`.

The built-in semantic tokens already adapt to dark mode: `bg`, `bg.subtle`,
`bg.muted`, `bg.emphasized`, `bg.panel`, `fg`, `fg.muted`, `fg.subtle`,
`border`, `border.muted`, `border.subtle` (and `.error`, `.warning`, `.success`,
`.info` variants). There is no ~~`fg.default`~~, ~~`bg.default`~~ or
~~`bg.surface`~~. Components that use `bg="bg.subtle"` instead of `bg="gray.50"`
get the correct dark mode value with no conditional logic.

---

## Recipes (single-component styles)

Recipes replace the outdated `styleConfig` pattern. Use them when a single
component has meaningful style variants that developers will reuse across the
project.

```tsx
import { defineConfig, defineRecipe, iodis } from "@iodis-ui/react"

export const pillRecipe = defineRecipe({
  base: {
    display: "inline-flex",
    alignItems: "center",
    px: "2",
    py: "0.5",
    borderRadius: "full",
    fontSize: "xs",
    fontWeight: "medium",
  },
  variants: {
    variant: {
      solid: { bg: "colorPalette.solid", color: "colorPalette.contrast" },
      subtle: { bg: "colorPalette.subtle", color: "colorPalette.fg" },
      outline: {
        borderWidth: "1px",
        borderColor: "colorPalette.muted",
        color: "colorPalette.fg",
      },
    },
    size: {
      sm: { px: "1.5", fontSize: "2xs" },
      md: { px: "2", fontSize: "xs" },
      lg: { px: "3", py: "1", fontSize: "sm" },
    },
  },
  defaultVariants: { variant: "subtle", size: "md" },
})

// A component with typed variant props
export const Pill = iodis("span", pillRecipe)

// Or register it in the theme (then run typegen) and use it by key
export const recipesConfig = defineConfig({
  theme: { recipes: { pill: pillRecipe } },
})

export const Example = () => (
  <Pill variant="solid" colorPalette="green">
    Active
  </Pill>
)
```

`colorPalette` inside a recipe is a placeholder — it resolves to whatever
`colorPalette` prop the consumer passes (`colorPalette="green"` →
`green.solid`). Do not register a recipe under the key of a built-in one
(`badge`, `button`) unless you mean to replace its styles everywhere.

---

## Slot recipes (multi-part components)

Slot recipes replace the outdated `multiStyleConfig` pattern. Use them when a
component has multiple coordinated parts that all respond to the same variants.

```tsx
import {
  Box,
  type RecipeVariantProps,
  defineSlotRecipe,
  useSlotRecipe,
} from "@iodis-ui/react"

export const profileCardRecipe = defineSlotRecipe({
  slots: ["root", "header", "body", "footer", "title"],
  base: {
    root: { bg: "bg.panel", rounded: "xl", overflow: "hidden", shadow: "sm" },
    header: {
      px: "6",
      py: "4",
      borderBottomWidth: "1px",
      borderColor: "border",
    },
    body: { px: "6", py: "4" },
    footer: { px: "6", py: "4", borderTopWidth: "1px", borderColor: "border" },
    title: { fontSize: "lg", fontWeight: "semibold", color: "fg" },
  },
  variants: {
    variant: {
      elevated: { root: { shadow: "md" } },
      outline: {
        root: { shadow: "none", borderWidth: "1px", borderColor: "border" },
      },
      filled: { root: { bg: "bg.subtle", shadow: "none" } },
    },
    size: {
      sm: {
        root: { rounded: "lg" },
        body: { px: "4", py: "3" },
        header: { px: "4", py: "3" },
      },
      md: {},
      lg: { body: { px: "8", py: "6" }, header: { px: "8", py: "6" } },
    },
  },
  defaultVariants: { variant: "elevated", size: "md" },
})

type ProfileCardProps = RecipeVariantProps<typeof profileCardRecipe> & {
  title: string
  children: React.ReactNode
}

export function ProfileCard({
  title,
  children,
  ...variants
}: ProfileCardProps) {
  const recipe = useSlotRecipe({ recipe: profileCardRecipe })
  const styles = recipe(variants)
  return (
    <Box css={styles.root}>
      <Box css={styles.header}>
        <Box as="h3" css={styles.title}>
          {title}
        </Box>
      </Box>
      <Box css={styles.body}>{children}</Box>
    </Box>
  )
}
```

`useSlotRecipe({ recipe })` types the variants from the recipe itself. To use
`useSlotRecipe({ key: "profileCard" })` instead, register the recipe
(`slotRecipes: { profileCard: profileCardRecipe }`) and run typegen.

---

## Coloring a part of a built-in component

Do not declare your own CSS variables to color a part (`"--indicator-bg"` in
`css`). Use one of these, in this order:

1. **`colorPalette` and the `colorPalette.*` tokens on the part**, for one place
   in the app:

```tsx
import { SegmentGroup } from "@iodis-ui/react"

export const PlanToggle = () => (
  <SegmentGroup.Root defaultValue="monthly" colorPalette="brand">
    <SegmentGroup.Indicator bg="colorPalette.solid" />
    <SegmentGroup.Items
      items={["monthly", "yearly"]}
      _checked={{ color: "colorPalette.contrast" }}
    />
  </SegmentGroup.Root>
)
```

2. **The slot recipe of the component in the theme**, for every use in the app.
   Only the parts and keys you give change; the rest of the built-in recipe
   stays:

```ts
import { defineConfig, defineSlotRecipe } from "@iodis-ui/react"
import { segmentGroupAnatomy } from "@iodis-ui/react/anatomy"

export const segmentGroupConfig = defineConfig({
  theme: {
    slotRecipes: {
      segmentGroup: defineSlotRecipe({
        // All the slots of the component, from its anatomy
        slots: segmentGroupAnatomy.keys(),
        base: {
          indicator: { bg: "colorPalette.solid" },
          item: { _checked: { color: "colorPalette.contrast" } },
        },
      }),
    },
  },
})
```

Connect the override to the anatomy of the component (`@iodis-ui/react/anatomy`,
`<component>Anatomy.keys()`) so that it keeps all its slots. If a value is
really new, add a token (`tokens` / `semanticTokens`); its CSS variable is then
`--io-*`.

---

## Typegen

Run typegen after adding custom tokens, semantic tokens, recipes, or slot
recipes. Without it, TypeScript won't know your custom values exist.

```bash
npx @iodis-ui/cli typegen ./theme.ts
```

| Flag                | Effect                                                        |
| ------------------- | ------------------------------------------------------------- |
| `--strict`          | Strict literal types for variant and size props (recommended) |
| `--watch`           | Re-runs automatically whenever the theme file changes         |
| `--outdir <dir>`    | Custom output directory for generated types                   |
| `--tsconfig <path>` | Path to tsconfig when using path aliases                      |

For active development: `npx @iodis-ui/cli typegen ./theme.ts --watch`

Typegen is required when you've added custom color tokens, semantic tokens,
spacing/font/radius tokens, or new recipes or slot recipes.

---

## Ejecting the default theme

For full control over Iodis's built-in tokens, recipes, and styles:

```bash
npx @iodis-ui/cli eject
```

Writes the complete default theme into a `theme/` directory (`--outdir <dir>` to
override), including separate files for tokens, semantic tokens, recipes, slot
recipes, text styles, layer styles, and animation styles — all as editable
`defineConfig` exports.

Use `eject` when modifying built-in component recipes or replacing large parts
of the default token scale. For smaller customizations (adding brand colors,
overriding a few tokens), extending with `defineConfig` is simpler.

---

## Output format

Produce:

1. **Complete theme config** — `defineConfig` with all relevant sections
2. **Proper imports** — `defineConfig`, `createSystem`, `defineRecipe`, etc.
   from `@iodis-ui/react`
3. **Provider wiring** — the `provider` snippet with `defaultSystem` replaced by
   your `system` (never a hand-written Provider)
4. **Usage examples** — show tokens/recipes consumed in a component
5. **Typegen reminder** — note when to run typegen

Brief explanation after the code (2–4 sentences) on key decisions. Skip for
trivial requests.
