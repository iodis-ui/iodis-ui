import * as p from "@clack/prompts"
import { ProxyAgent } from "undici"
import { z } from "zod"
import { requireUrl } from "./config"
import {
  componentListSchema,
  searchResultsSchema,
  themeIndexSchema,
} from "./schema"
import type { SearchItem } from "./schema"
import { getSnippetSource } from "./snippets"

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

/**
 * The snippet list: from REGISTRY_URL when it is set and responds, otherwise
 * the snippets built into the CLI (see `utils/snippets.ts`).
 */
function snippets() {
  return getSnippetSource({
    log: (message) => p.log.info(message),
    warn: (message) => p.log.warn(message),
    fetch: request,
  })
}

export async function fetchCompositions() {
  return snippets().list()
}

export async function fetchComposition(id: string) {
  return snippets().get(id)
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
