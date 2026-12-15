import packageJson from "../../package.json" with { type: "json" }

/**
 * The version of the package. The server reports it to MCP clients and on the
 * root endpoint of the HTTP server; it is the same version as every other
 * published @iodis-ui package of the release.
 */
export const version: string = packageJson.version
