/**
 * Entries of the component index (`public/r/types/index.json`) whose props or
 * examples live under another name.
 *
 * The index mixes two kinds of names: component directories of
 * `@iodis-ui/react` (`radio-group`, `toast`, ...) and the names of docs pages
 * and snippets (`radio`, `toaster`, ...). Props are generated per component
 * directory and examples per docs page, so without these links half of each
 * pair had no data.
 *
 * `scripts/generate-types.ts` and `scripts/generate-examples.ts` write a file
 * for every linked entry, so the docs site, its API routes and the MCP server
 * find props and examples for every component in the index without knowing
 * about the links. The test `apps/mcp/__tests__/data-coverage.test.ts` fails
 * when an entry of the index has no props or no examples.
 */

export interface PropsLink {
  /** The index entry whose props file is copied. */
  from: string
  /** Why the props live there. */
  reason: string
}

export interface ExamplesLink {
  /** The example group (file prefix in `apps/compositions/src/examples`). */
  from: string
  /** Keep only the examples whose code matches. Default: all of them. */
  match?: RegExp
  /** Why the examples live there; written into the generated file. */
  note: string
}

export const propsLinks: Record<string, PropsLink> = {
  radio: {
    from: "radio-group",
    reason:
      "The Radio snippet wraps RadioGroup.Item; RadioGroup is the component",
  },
  rating: {
    from: "rating-group",
    reason: "The Rating snippet wraps RatingGroup",
  },
  "segmented-control": {
    from: "segment-group",
    reason: "The SegmentedControl snippet wraps SegmentGroup",
  },
  toaster: {
    from: "toast",
    reason: "Toaster and createToaster are exported from the toast component",
  },
  "close-button": {
    from: "button",
    reason: "CloseButton is exported from the button component",
  },
  // The docs site (`app/api/types/[component]/route.ts`) and the MCP server
  // (`apps/mcp/src/lib/data.ts`) also redirect `hstack` and `vstack` to
  // `stack`, which keeps data generated before these links working.
  hstack: { from: "stack", reason: "HStack is Stack with a fixed direction" },
  vstack: { from: "stack", reason: "VStack is Stack with a fixed direction" },
}

export const examplesLinks: Record<string, ExamplesLink> = {
  "radio-group": {
    from: "radio",
    note: 'RadioGroup is documented on the "Radio" page; these are its examples.',
  },
  "rating-group": {
    from: "rating",
    note: 'RatingGroup is documented on the "Rating" page; these are its examples.',
  },
  "segment-group": {
    from: "segmented-control",
    note: 'SegmentGroup is documented on the "Segmented Control" page; these are its examples.',
  },
  toast: {
    from: "toaster",
    note: 'Toast is documented on the "Toast" page, whose examples are named "toaster-*".',
  },
  hstack: {
    from: "stack",
    match: /<HStack\b/,
    note: 'HStack is documented on the "Stack" page; these are its examples that use HStack.',
  },
  vstack: {
    from: "stack",
    match: /<VStack\b/,
    note: 'VStack is documented on the "Stack" page; these are its examples that use VStack.',
  },
  circle: {
    from: "center",
    match: /<Circle\b/,
    note: 'Circle is documented on the "Center" page; these are its examples that use Circle.',
  },
  square: {
    from: "center",
    match: /<Square\b/,
    note: 'Square is documented on the "Center" page; these are its examples that use Square.',
  },
  spacer: {
    from: "flex",
    match: /<Spacer\b/,
    note: 'Spacer is documented on the "Flex" page; these are its examples that use Spacer.',
  },
  "input-group": {
    from: "input",
    match: /<InputGroup\b/,
    note: 'InputGroup is documented on the "Input" page; these are its examples that use InputGroup.',
  },
  "input-addon": {
    from: "input",
    match: /\b(startAddon|endAddon)=/,
    note: "InputAddon is rendered by InputGroup: pass `startAddon` or `endAddon` to InputGroup instead of using InputAddon directly. These are the Input examples that do that.",
  },
  "input-element": {
    from: "input",
    match: /\b(startElement|endElement)=/,
    note: "InputElement is rendered by InputGroup: pass `startElement` or `endElement` to InputGroup instead of using InputElement directly. These are the Input examples that do that.",
  },
}

/**
 * Index entries that have no props on purpose, with the reason. The coverage
 * test accepts them; every other entry must have props and examples.
 */
export const withoutProps = {
  /** Every entry of `charts` in the index. */
  charts:
    "Charts (`@iodis-ui/charts`) are configured through `useChart` and Recharts components and take Recharts props: the docs have no props tables for them, and the MCP tool get_component_props only offers the `components` of the index.",
}
