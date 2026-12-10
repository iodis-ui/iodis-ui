import { z } from "zod"

export const compositionFileSchema = z.object({
  type: z.string(),
  id: z.string(),
  file: z.object({
    name: z.string(),
    content: z.string(),
  }),
  component: z.string(),
  npmDependencies: z.array(z.string()),
  fileDependencies: z.array(z.string()),
})

export interface CompositionFile extends z.infer<
  typeof compositionFileSchema
> {}

export const compositionIndexSchema = z.array(
  z.object({
    type: z.string(),
    id: z.string(),
    file: z.string(),
    component: z.string(),
    npmDependencies: z.array(z.string()),
    fileDependencies: z.array(z.string()),
  }),
)

export interface Compositions extends z.infer<typeof compositionIndexSchema> {}

export const httpUrlSchema = z.url({ protocol: /^https?$/ })

/**
 * Remote addresses have no default: commands that need them fail with a clear
 * error when they are missing (see `utils/config.ts`).
 */
export const processEnvSchema = z.object({
  /** Base URL for snippet/composition JSON (`/compositions/*.json`). */
  REGISTRY_URL: httpUrlSchema.optional(),
  /** Base URL for docs site API (types, theme, search, examples). */
  IODIS_DOCS_URL: httpUrlSchema.optional(),
  HTTPS_PROXY: z.string().optional(),
})

export const componentListSchema = z.object({
  components: z.array(z.string()),
  charts: z.array(z.string()),
})

export type ComponentList = z.infer<typeof componentListSchema>

export const searchItemSchema = z.object({
  label: z.string(),
  slug: z.string(),
  url: z.string(),
  description: z.string(),
  category: z.string(),
})

export type SearchItem = z.infer<typeof searchItemSchema>

export const searchResultsSchema = z.array(searchItemSchema)

export const themeEntrySchema = z.object({
  key: z.string(),
  values: z.unknown(),
})

export const themeIndexSchema = z.array(themeEntrySchema)

export type ThemeEntry = z.infer<typeof themeEntrySchema>

export const addCommandFlagsSchema = z.object({
  force: z.boolean().optional(),
  dryRun: z.boolean().optional(),
  outdir: z.string().optional(),
  all: z.boolean().optional(),
  tsx: z.boolean().optional(),
})

export interface AddCommandFlags extends z.infer<
  typeof addCommandFlagsSchema
> {}
