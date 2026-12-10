import { describe, expect, it } from "vitest"
import { processEnvSchema } from "../src/utils/schema"

describe("cli response schemas", () => {
  it("has no default for remote URLs and rejects a value that is not a URL", () => {
    const env = processEnvSchema.parse({})
    expect(env.IODIS_DOCS_URL).toBeUndefined()
    expect(env.REGISTRY_URL).toBeUndefined()
    expect(
      processEnvSchema.safeParse({ IODIS_DOCS_URL: "not a url" }).success,
    ).toBe(false)
    expect(
      processEnvSchema.safeParse({ REGISTRY_URL: "ftp://example.com" }).success,
    ).toBe(false)
    expect(
      processEnvSchema.parse({ IODIS_DOCS_URL: "http://localhost:3000" })
        .IODIS_DOCS_URL,
    ).toBe("http://localhost:3000")
  })
})
