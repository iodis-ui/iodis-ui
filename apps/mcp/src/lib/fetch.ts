import { getDocsUrl } from "./config.js"
import { uniq } from "./uniq.js"

interface ComponentList {
  components: string[]
  charts: string[]
}

/**
 * Generic fetch utility with consistent error handling
 */
async function fetchJson<T>(
  url: string,
  options?: RequestInit,
  errorContext?: string,
): Promise<T> {
  const response = await fetch(url, options)

  if (!response.ok) {
    const context = errorContext || `fetch ${url}`
    throw new Error(
      `Failed to ${context}: ${response.status} ${response.statusText}`,
    )
  }

  return response.json() as Promise<T>
}

/**
 * Creates a URL on the configured IodisUI docs site (`IODIS_DOCS_URL`)
 */
function createIodisUrl(path: string): string {
  return `${getDocsUrl()}${path}`
}

/**
 * Fetches the list of all available IodisUI components and charts
 */
export async function fetchComponentList(): Promise<ComponentList> {
  return fetchJson<ComponentList>(
    createIodisUrl("/api/types"),
    undefined,
    "fetch component list",
  )
}

/**
 * Fetches the properties/props for a specific IodisUI component
 */
export async function fetchComponentProps(component: string): Promise<any> {
  return fetchJson(
    createIodisUrl(`/api/types/${component}`),
    undefined,
    `fetch props for component ${component}`,
  )
}

/**
 * Fetches example code for a specific IodisUI component
 */
export async function fetchComponentExample(component: string): Promise<any> {
  return fetchJson(
    createIodisUrl(`/r/examples/${component}.json`),
    undefined,
    `fetch example for component ${component}`,
  )
}

/**
 * Gets the combined list of all components (regular + charts)
 */
export async function getAllComponentNames(): Promise<string[]> {
  const componentList = await fetchComponentList()
  return uniq([...componentList.components, ...componentList.charts])
}

/**
 * Gets only the regular components (excludes charts)
 */
export async function getRegularComponentNames(): Promise<string[]> {
  const componentList = await fetchComponentList()
  return uniq(componentList.components)
}

/**
 * Fetches the design context from the IodisUI API
 */
export async function fetchTheme(): Promise<any> {
  return fetchJson(createIodisUrl("/api/theme"), undefined, "fetch theme")
}

/**
 * Fetches the token categories from the IodisUI API
 */
export async function fetchTokenCategories(): Promise<any> {
  return fetchJson(
    createIodisUrl("/api/theme/tokens"),
    undefined,
    "fetch theme customization",
  )
}

export interface SearchItem {
  label: string
  slug: string
  url: string
  description: string
  category: string
}

/**
 * Searches the IodisUI documentation
 */
export async function searchDocs(query: string): Promise<SearchItem[]> {
  return fetchJson<SearchItem[]>(
    createIodisUrl(`/api/search?query=${encodeURIComponent(query)}`),
    undefined,
    "search docs",
  )
}
