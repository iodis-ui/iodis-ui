import { z } from "zod"
import { type SearchItem } from "../lib/data.js"
import { errorResult } from "../lib/result.js"
import type { Tool } from "../lib/types.js"

export const searchDocsTool: Tool = {
  name: "search_docs",
  description:
    "Use as a last resort when other tools don't provide the needed information. Search IodisUI documentation for components, styling guides, theming, and getting started guides. Returns matching documentation pages with their titles, descriptions, and URLs.",
  exec(server, { name, description, data }) {
    server.tool(
      name,
      description,
      {
        query: z
          .string()
          .describe("Search query to find relevant documentation"),
      },
      async ({ query }) => {
        let results: SearchItem[]
        try {
          results = await data.search(query)
        } catch (error) {
          return errorResult("Failed to search the docs", error)
        }

        if (results.length === 0) {
          return {
            content: [
              {
                type: "text",
                text: `No documentation found for "${query}". Try searching for component names like "button", "modal", or topics like "styling", "theming".`,
              },
            ],
          }
        }

        const formattedResults = results
          .map(
            (item) =>
              `- ${item.label} (${item.category}): ${item.description}\n  ${item.url ? `URL: ${item.url}` : `Path: ${item.slug}`}`,
          )
          .join("\n\n")

        return {
          content: [
            {
              type: "text",
              text: `Found ${results.length} result(s) for "${query}":\n\n${formattedResults}`,
            },
          ],
        }
      },
    )
  },
}
