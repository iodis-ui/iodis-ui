import { BASE_URL } from "@/lib/constants"
import { data } from "@/lib/search"
import { type InternalSearchItem, searchFuseOptions } from "@/lib/search-data"
import Fuse from "fuse.js"

export interface SearchItem {
  label: string
  slug: string
  url: string
  description: string
  category: string
}

function toSearchItem(item: InternalSearchItem): SearchItem {
  return {
    label: item.label,
    slug: `/${item.value}`,
    url: `${BASE_URL}/${item.value}`,
    description: item.description,
    category: item.category,
  }
}

function searchItems(query: string): SearchItem[] {
  const allItems = Object.values(data).flat()
  const fuse = new Fuse(allItems, searchFuseOptions)
  const results = fuse.search(query)

  return results
    .sort((a, b) => (a.score || 1) - (b.score || 1))
    .map((result) => toSearchItem(result.item))
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const query = searchParams.get("query")

  if (!query) {
    return Response.json(data)
  }

  const results = searchItems(query)

  return Response.json(results)
}
