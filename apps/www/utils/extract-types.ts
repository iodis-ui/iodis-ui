import { readFile } from "node:fs/promises"
import { dirname } from "node:path"
import ts, { readConfigFile } from "typescript"

interface Prop {
  type: string
  defaultValue?: string | boolean | null
  isRequired: boolean
  description?: string
}

interface PropRecord {
  [component: string]: Prop
}

interface TypeSearchOptions {
  shouldIgnoreProperty?: (property: ts.Symbol) => boolean | undefined
}

function formatValue(value: string | undefined) {
  if (!value) return
  // convert "\"column\"", to "column"
  const x = value.replace(/^"(.*)"$/, "$1")
  return x === "true" ? true : x === "false" ? false : x
}

async function extractPropertiesOfTypeName(
  searchTerm: string | RegExp,
  sourceFile: ts.SourceFile,
  typeChecker: ts.TypeChecker,
  { shouldIgnoreProperty = () => false }: TypeSearchOptions = {},
) {
  const regexSearchTerm =
    typeof searchTerm === "string" ? `^${searchTerm}$` : searchTerm

  const typeStatements = sourceFile.statements.filter(
    (statement) =>
      (ts.isInterfaceDeclaration(statement) ||
        ts.isTypeAliasDeclaration(statement)) &&
      new RegExp(regexSearchTerm).test(statement.name.getText()),
  )

  const results: Record<string, PropRecord> = {}

  for (const typeStatement of typeStatements) {
    const properties: PropRecord = {}
    const type = typeChecker.getTypeAtLocation(typeStatement)

    for (const property of type.getProperties()) {
      if (shouldIgnoreProperty(property)) {
        continue
      }

      const propertyName = property.getName()
      const type = typeChecker.getTypeOfSymbolAtLocation(property, sourceFile)

      let [, typeString] = property.valueDeclaration?.getText().split(":") ?? []
      typeString = typeString?.trim().replace(";", "")

      const docTags = property.getJsDocTags()

      const defaultValue =
        docTags
          .find((tag) => tag.name === "default")
          ?.text?.map((doc) => doc.text)
          ?.join("\n") || undefined

      const nonNullableType = type.getNonNullableType()

      const typeName = typeChecker.typeToString(nonNullableType)
      const required = nonNullableType === type && typeName !== "any"

      // Props that come through mapped types (Omit, Pick, ...) have no
      // declaration text to read the type from: ask the type checker instead.
      if (!typeString) {
        typeString = typeChecker
          .typeToString(type, sourceFile, ts.TypeFormatFlags.NoTruncation)
          .replace(/import\("[^"]*"\)\./g, "")
      }

      properties[propertyName] = {
        type: typeString,
        defaultValue: formatValue(defaultValue),
        isRequired: required,
        description:
          property
            .getDocumentationComment(typeChecker)
            .map((comment) => comment.text)
            .join("\n") || undefined,
      }
    }

    let typeName = (typeStatement as any).name.getText() as string

    if (/Props$/.test(typeName)) {
      typeName = typeName.replace(/Props$/, "")
      results[typeName] = properties
    }
  }

  return Object.keys(results).length ? results : null
}

function createTypeSearch(
  tsConfigPath: string,
  typeSearchOptions: TypeSearchOptions = {},
) {
  const { shouldIgnoreProperty } = typeSearchOptions
  const configFile = readConfigFile(tsConfigPath, ts.sys.readFile)
  const basePath = dirname(tsConfigPath)
  const { fileNames, options } = ts.parseJsonConfigFileContent(
    configFile.config,
    ts.sys,
    basePath,
  )

  const program = ts.createProgram(fileNames, options)
  const sourceFiles = program.getSourceFiles()

  return async (
    searchTerm: Parameters<typeof extractPropertiesOfTypeName>[0],
  ) => {
    const results: Record<string, PropRecord> = {}
    for (const sourceFile of sourceFiles) {
      const typeInfo = await extractPropertiesOfTypeName(
        searchTerm,
        sourceFile,
        program.getTypeChecker(),
        { shouldIgnoreProperty },
      )
      Object.assign(results, typeInfo)
    }
    return results
  }
}

function getSourceFileName(symbol: ts.Symbol): string | undefined {
  const declarations = symbol.getDeclarations()
  if (!declarations || declarations.length === 0) {
    return undefined
  }
  const sourceFile = declarations[0].getSourceFile()
  return sourceFile ? sourceFile.fileName : undefined
}

function extractTypeExports(code: string) {
  type ExportedType = {
    [typeName: string]: any
  }

  const exported: ExportedType = {}
  const declared = new Set<string>()

  const exportedTypeRegex = /export type\s*{([^}]+)}/g
  let match = exportedTypeRegex.exec(code)

  while (match != null) {
    const types = match[1].split(",").map((s) => s.trim())
    types.forEach((type) => {
      let [typeName] = type.split(" ") ?? []
      exported[typeName] = true
    })
    match = exportedTypeRegex.exec(code)
  }

  // Props declared in the entry file itself (`index.tsx` of a component like
  // Square, or a file component like Theme) are not re-exported with
  // `export type { ... }`: pick up their declarations too.
  const declaredPropsRegex =
    /export\s+(?:interface|type)\s+([A-Za-z0-9_]+Props)\b/g
  match = declaredPropsRegex.exec(code)
  while (match != null) {
    if (!exported[match[1]]) declared.add(match[1])
    match = declaredPropsRegex.exec(code)
  }

  const exportedTypes = Object.keys(exported).filter(Boolean)

  return { exportedTypes, declaredTypes: Array.from(declared) }
}

function shouldIgnoreProperty(property: ts.Symbol) {
  const sourceFileName = getSourceFileName(property)
  const isExternal =
    /(node_modules|styled-system|@types\/react|apps\/|compositions)/.test(
      sourceFileName ?? "",
    )
  const isExcludedByName = ["children"].includes(property.getName())
  return isExternal || isExcludedByName
}

export async function extractTypes(file: string) {
  const content = await readFile(file, "utf8")
  const searchType = createTypeSearch("tsconfig.json", { shouldIgnoreProperty })

  const { exportedTypes, declaredTypes } = extractTypeExports(content)
  const exported = await Promise.all(exportedTypes.map(searchType))
  // A declared interface whose props all come from elsewhere (e.g. Ark UI's
  // `Format.NumberProps`) adds an empty part: keep only parts with props.
  const declared = (await Promise.all(declaredTypes.map(searchType))).map(
    (value) =>
      Object.fromEntries(
        Object.entries(value).filter(
          ([, props]) => Object.keys(props).length > 0,
        ),
      ),
  )

  return [...exported, ...declared]
    .filter((value) => Object.keys(value).length !== 0)
    .reduce((acc, value) => ({ ...acc, ...value }), {})
}
