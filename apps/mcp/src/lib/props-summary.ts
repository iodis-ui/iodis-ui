/**
 * A short list of the props of every part of a component, for the answer of
 * `get_component_example`: the prop names, and the values of props with a
 * fixed set of values (`variant`, `size`). One call then shows the usage and
 * what else the component accepts; `get_component_props` has the types and
 * the descriptions.
 */

interface PropInfo {
  type?: string
}

type PropsJson = Record<string, { props?: Record<string, PropInfo> }>

/** Props every IodisUI part has, left out of the summary. */
const COMMON = new Set(["as", "asChild"])

/** `"solid" | "outline"` for a union of string literals, else undefined. */
export function literalValues(type: string | undefined): string | undefined {
  if (!type) return undefined
  let inner = type.trim()
  const conditional = /^ConditionalValue<(.*)>$/.exec(inner)
  if (conditional) inner = conditional[1]
  const members = inner
    .split("|")
    .map((member) => member.trim())
    .filter((member) => member !== "undefined")
  if (members.length === 0 || members.length > 16) return undefined
  if (!members.every((member) => /^"[^"]*"$/.test(member))) return undefined
  return members.join(" | ")
}

export function propsSummary(json: unknown): Record<string, string[]> {
  const summary: Record<string, string[]> = {}
  if (!json || typeof json !== "object") return summary
  for (const [part, info] of Object.entries(json as PropsJson)) {
    if (!info || typeof info !== "object" || !("props" in info)) continue
    const props = Object.entries(info.props ?? {})
      .filter(([name]) => !COMMON.has(name))
      .map(([name, prop]) => {
        const values = literalValues(prop?.type)
        return values ? `${name}: ${values}` : name
      })
    // Every part, also one with no props of its own (Field.Label)
    summary[part] = props
  }
  return summary
}

export const PROPS_NOTE =
  "props: every part of the component with its own props (and the values of props that have a fixed set of values, like variant and size). Every part also takes the style props and the attributes of its HTML element. A part or a variant value that is not listed does not exist; get_component_props has the types and descriptions."
