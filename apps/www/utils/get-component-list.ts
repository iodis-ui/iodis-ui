import { findUpSync } from "find-up-simple"
import { readdir } from "fs/promises"
// platform `path`: findUpSync returns a native path (with `\` on Windows),
// which `path/posix` cannot split
import { dirname, extname, resolve } from "path"

const isFileType = (file: string) => extname(file).startsWith(".ts")

export const getComponentDir = () => {
  const rootPath = findUpSync("pnpm-workspace.yaml")
  if (!rootPath) throw new Error("Not found")
  return resolve(dirname(rootPath), "packages", "react", "src", "components")
}

export const getComponentList = async () => {
  const componentDir = getComponentDir()
  const dirs = await readdir(componentDir, { withFileTypes: false })
  return dirs.filter((v) => !isFileType(v))
}

export const staticComponentList = [
  "box",
  "center",
  "container",
  "flex",
  "float",
  "grid",
  "group",
  "highlight",
  "portal",
  "for",
  "client-only",
  "show",
  "checkmark",
  "radiomark",
  "heading",
]

/**
 * Components that are a single file in the components directory instead of a
 * directory (`packages/react/src/components/theme.tsx`).
 */
export const fileComponentList = ["theme"]
