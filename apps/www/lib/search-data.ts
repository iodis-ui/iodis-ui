import type { IFuseOptions } from "fuse.js"

/**
 * Search index of the docs, built from the docs pages. Shared by the command
 * menu and `/api/search` of the docs site, and by the build of the MCP server
 * (`apps/mcp/scripts/embed-data.ts`), which embeds the same index. Keep this
 * file free of imports that need the Next.js or velite setup.
 */

export interface DocPage {
  title: string
  slug: string
  description: string
  category: string
}

export interface InternalSearchItem {
  label: string
  value: string
  description: string
  category: string
}

function section(
  docs: DocPage[],
  prefix: string,
  category: string,
  label: (page: DocPage) => string = (page) => page.title,
): InternalSearchItem[] {
  return docs
    .filter((page) => page.category.startsWith(prefix))
    .map((page) => ({
      label: label(page),
      value: page.slug,
      description: page.description,
      category,
    }))
}

export function toSearchData(docs: DocPage[]) {
  return {
    getStarted: section(docs, "docs/get-started", "Get started"),
    styling: section(docs, "docs/styling", "Styling"),
    theming: section(docs, "docs/theming", "Styling"),
    components: section(docs, "docs/components", "Component"),
    charts: section(docs, "docs/charts", "Charts", (page) =>
      page.title === "Charts" ? "Get Started" : page.title,
    ),
  }
}

export const searchFuseOptions: IFuseOptions<InternalSearchItem> = {
  keys: [
    { name: "label", weight: 0.5 },
    { name: "description", weight: 0.3 },
    { name: "category", weight: 0.2 },
  ],
  threshold: 0.3,
  distance: 100,
  minMatchCharLength: 2,
  includeScore: true,
  ignoreLocation: false,
  findAllMatches: true,
  useExtendedSearch: true,
}
