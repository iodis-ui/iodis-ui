/**
 * Reads an npm tarball (gzip + tar) without the `tar` program, so the same
 * code works on Windows, macOS and Linux.
 */
import { createHash } from "node:crypto"
import { readFileSync } from "node:fs"
import { gunzipSync } from "node:zlib"

/** The files of the tarball, by path (`package/package.json`, ...). */
export function readTarball(file: string): Map<string, Buffer> {
  const data = gunzipSync(readFileSync(file))
  const files = new Map<string, Buffer>()
  let offset = 0
  let longName: string | undefined
  while (offset + 512 <= data.length) {
    const header = data.subarray(offset, offset + 512)
    if (header.every((byte) => byte === 0)) break
    const field = (start: number, length: number) =>
      header
        .subarray(start, start + length)
        .toString("utf8")
        .replace(/\0.*$/s, "")
    const size = parseInt(field(124, 12).trim() || "0", 8)
    const type = field(156, 1)
    const prefix = field(345, 155)
    let name = prefix ? `${prefix}/${field(0, 100)}` : field(0, 100)
    const body = data.subarray(offset + 512, offset + 512 + size)
    offset += 512 + Math.ceil(size / 512) * 512
    if (type === "L") {
      longName = body.toString("utf8").replace(/\0.*$/s, "")
      continue
    }
    if (longName) {
      name = longName
      longName = undefined
    }
    if (type === "0" || type === "") files.set(name, Buffer.from(body))
  }
  return files
}

/** `sha512-<base64>`, as npm writes it in `integrity`. */
export function integrityOf(file: string): string {
  return `sha512-${createHash("sha512").update(readFileSync(file)).digest("base64")}`
}
