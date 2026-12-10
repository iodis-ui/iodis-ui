import type { CallToolResult } from "@modelcontextprotocol/sdk/types.js"
import { z } from "zod"

/** Message of an error, without a stack trace. */
export function messageOf(error: unknown): string {
  return error instanceof Error ? error.message : String(error)
}

/** A tool result for a failure: a clear message, `isError`, no stack trace. */
export function errorResult(context: string, error: unknown): CallToolResult {
  return {
    isError: true,
    content: [{ type: "text", text: `${context}: ${messageOf(error)}` }],
  }
}

/**
 * Schema of a component name: an enum of the known names, or any string when
 * the list could not be loaded at startup (the call then reports the error).
 */
export function componentNameSchema(names: string[], description: string) {
  return names.length > 0
    ? z.enum(names as [string, ...string[]]).describe(description)
    : z.string().describe(description)
}
