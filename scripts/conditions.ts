/**
 * prepack / postpack of the published packages (run from the package folder).
 *
 * - prepack: removes the "dev" export condition (it points to `src`, which is
 *   not in the tarball) and copies the LICENSE of the repository into the
 *   package. The original package.json is kept as package.backup.json.
 * - postpack (`--restore`): puts package.json back and removes the copied
 *   LICENSE.
 *
 * The MIT license asks every copy to carry the copyright notice, so every
 * tarball has the LICENSE of the repository. The copy is in .gitignore.
 */
import {
  copyFileSync,
  existsSync,
  readFileSync,
  renameSync,
  rmSync,
  writeFileSync,
} from "node:fs"
import { dirname, resolve } from "node:path"
import { fileURLToPath } from "node:url"

const backupFilename = "package.backup.json"
const copiedLicenseMarker = ".license-copied"
const rootLicense = resolve(
  dirname(fileURLToPath(import.meta.url)),
  "..",
  "LICENSE",
)

function main() {
  const cwd = process.cwd()
  const sourcePath = resolve(cwd, "package.json")
  const backupPath = resolve(cwd, backupFilename)

  if (process.argv.includes("--restore")) {
    removeLicense(cwd)
    restore({ sourcePath, backupPath })
    return
  }

  copyLicense(cwd)
  clean({ sourcePath, backupPath })
}

function clean(options: { sourcePath: string; backupPath: string }) {
  const packageJson = JSON.parse(readFileSync(options.sourcePath, "utf8"))

  let changed = false

  for (const key in packageJson.exports) {
    if (packageJson.exports[key]?.["dev"]) {
      delete packageJson.exports[key]["dev"]
      changed = true
    }
  }

  if (changed) {
    renameSync(options.sourcePath, options.backupPath)
    writeFileSync(
      options.sourcePath,
      `${JSON.stringify(packageJson, null, 2)}\n`,
    )
  }
}

function restore(options: { sourcePath: string; backupPath: string }) {
  if (existsSync(options.backupPath)) {
    renameSync(options.backupPath, options.sourcePath)
  }
}

function copyLicense(cwd: string) {
  const target = resolve(cwd, "LICENSE")
  if (existsSync(target)) return
  copyFileSync(rootLicense, target)
  writeFileSync(resolve(cwd, copiedLicenseMarker), "")
}

function removeLicense(cwd: string) {
  const marker = resolve(cwd, copiedLicenseMarker)
  if (!existsSync(marker)) return
  rmSync(resolve(cwd, "LICENSE"), { force: true })
  rmSync(marker, { force: true })
}

main()
