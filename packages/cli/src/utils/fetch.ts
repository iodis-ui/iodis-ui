import { ProxyAgent } from "undici"
import { z } from "zod"
import { requireUrl } from "./config"
import {
  componentListSchema,
  compositionFileSchema,
  compositionIndexSchema,
  searchResultsSchema,
  themeIndexSchema,
} from "./schema"
import type { SearchItem } from "./schema"

let dispatcher: ProxyAgent | undefined

function getDispatcher() {
  const proxy = process.env.HTTPS_PROXY
  if (proxy && !dispatcher) dispatcher = new ProxyAgent(proxy)
  return dispatcher
}

/**
 * Wrapper around the native `fetch` that routes requests through an
 * `HTTPS_PROXY` when one is configured. Node's global fetch accepts undici's
 * `dispatcher` option at runtime, but the DOM `RequestInit` type doesn't
 * declare it, so the cast is centralized here.
 */
function request(input: string, init: RequestInit = {}): Promise<Response> {
  return fetch(input, { ...init, dispatcher: getDispatcher() } as RequestInit)
}

// Addresses are read when a command needs them (not at import time), so that
// `.env` is already loaded and offline commands work without them.
function docsUrl(path: string): string {
  const origin = requireUrl("IODIS_DOCS_URL")
  return `${origin}${path.startsWith("/") ? path : `/${path}`}`
}

function parseWithSchema<T>(
  json: unknown,
  schema: z.ZodType<T>,
  context: string,
): T {
  const parsed = schema.safeParse(json)
  if (!parsed.success) {
    const detail = parsed.error.issues
      .map((i) =>
        i.path.length ? `${i.path.join(".")}: ${i.message}` : i.message,
      )
      .join("; ")
    throw new Error(`Invalid ${context} response: ${detail}`)
  }
  return parsed.data
}

export async function fetchCompositions() {
  const registry = requireUrl("REGISTRY_URL")
  const res = await request(`${registry}/compositions/index.json`)
  const json = await res.json()
  return compositionIndexSchema.parse(json)
}

export async function fetchComposition(id: string) {
  const registry = requireUrl("REGISTRY_URL")
  try {
    const res = await request(`${registry}/compositions/${id}.json`)
    const json = await res.json()
    return compositionFileSchema.parse(json)
  } catch (error) {
    throw new Error(
      `Failed to fetch snippet "${id}". Make sure the id is correct or run @iodis-ui/cli snippet list to see available snippets.`,
    )
  }
}

export async function fetchComponentList() {
  const res = await request(`${docsUrl("/api/types")}`)
  if (!res.ok) {
    throw new Error(
      `Failed to fetch component list: ${res.status} ${res.statusText}`,
    )
  }
  const json: unknown = await res.json()
  return parseWithSchema(json, componentListSchema, "component list")
}

export async function fetchComponentProps(component: string): Promise<unknown> {
  const res = await request(`${docsUrl(`/api/types/${component}`)}`)
  if (!res.ok) {
    throw new Error(
      `Failed to fetch props for "${component}": ${res.status} ${res.statusText}`,
    )
  }
  const json: unknown = await res.json()
  return parseWithSchema(json, z.unknown(), `props for "${component}"`)
}

export async function fetchComponentExample(
  component: string,
): Promise<unknown> {
  const res = await request(`${docsUrl(`/r/examples/${component}.json`)}`)
  if (!res.ok) {
    throw new Error(
      `Failed to fetch example for "${component}": ${res.status} ${res.statusText}`,
    )
  }
  const json: unknown = await res.json()
  return parseWithSchema(json, z.unknown(), `example for "${component}"`)
}

export async function fetchTheme() {
  const res = await request(`${docsUrl("/api/theme")}`)
  if (!res.ok) {
    throw new Error(`Failed to fetch theme: ${res.status} ${res.statusText}`)
  }
  const json: unknown = await res.json()
  return parseWithSchema(json, themeIndexSchema, "theme")
}

export async function searchDocs(query: string): Promise<SearchItem[]> {
  const res = await request(
    `${docsUrl("/api/search")}?query=${encodeURIComponent(query)}`,
  )
  if (!res.ok) {
    throw new Error(`Failed to search docs: ${res.status} ${res.statusText}`)
  }
  const json: unknown = await res.json()
  return parseWithSchema(json, searchResultsSchema, "search")
}

export type { SearchItem } from "./schema"
