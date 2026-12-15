# Getting started: from zero to a project with IodisUI and its AI layer

One page for a new project. Replace `1.0.0` with the latest release (see
`CHANGELOG.md`); every `@iodis-ui` package of a release has the same version.

**You need:** Node 22 or newer, a GitHub account with read access to
`iodis-ui/iodis-ui`, and Claude Code.

## 1. Token (once every 90 days)

GitHub → Settings → Developer settings → Personal access tokens → **Tokens
(classic)** → Generate new token (classic):

- scope: `read:packages` only
- expiration: 90 days

If GitHub shows **Configure SSO** next to the token, authorize it for
`iodis-ui`. Fine-grained tokens do not work with GitHub Packages for npm.

## 2. Sign in to the registry (once per machine)

```sh
npm login --scope=@iodis-ui --auth-type=legacy --registry=https://npm.pkg.github.com
```

Username: your GitHub user name. Password: the token. npm stores the token in
your user `.npmrc` (`%USERPROFILE%\.npmrc` on Windows, `~/.npmrc` elsewhere),
never in a project.

## 3. Project

```sh
npm create vite@latest my-app -- --template react-ts
cd my-app
```

Add a file `.npmrc` to the project with one line, and commit it:

```
@iodis-ui:registry=https://npm.pkg.github.com
```

## 4. IodisUI

```sh
npm i @iodis-ui/react@1.0.0 @emotion/react
npx @iodis-ui/cli@1.0.0 snippet add provider
```

Wrap `<App />` in `<Provider>` from `@/components/ui/provider` in `main.tsx`.
The full steps for Vite and Next.js (the `@/` path alias, the Provider) are on
the docs page "Installation" and in the `installation` tool of the MCP server.
Charts: `npm i @iodis-ui/charts@1.0.0 recharts`.

## 5. AI layer

```sh
npx @iodis-ui/cli@1.0.0 ai add
```

It writes the skills (`.claude/skills/iodis-ui-builder`,
`.claude/skills/iodis-ui-refactor`) and `.mcp.json` with the MCP server
`@iodis-ui/react-mcp@1.0.0`. Commit them, so everyone on the project has the
same setup.

On Windows `.mcp.json` starts the server with `cmd /c npx`, elsewhere with
`npx`. In a team that uses both, see "Mixed Windows and macOS teams" below.

## 6. Check

1. Run `claude` in the project. Accept the project's MCP server when asked;
   `/mcp` shows `iodis-ui` as connected.
2. Ask: _"Build a sign-in form with IodisUI (email, password, remember me)."_
3. Expected: imports only from `@iodis-ui/react`, the Provider from the snippet,
   and `npm run build` passes.

## 7. Updating

All `@iodis-ui` packages move together:

```sh
npm i @iodis-ui/react@1.1.0 @iodis-ui/charts@1.1.0
npx @iodis-ui/cli@1.1.0 ai add
```

`ai add` replaces the skills and the server version, unless you edited the
skills by hand (then it says so; `--force` replaces them).

## Problems

| Symptom                                     | Cause                                                                                                                                                                  |
| ------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `401` or `403` from `npm.pkg.github.com`    | The token expired, has no `read:packages`, or is not authorized for SSO: make a new one, step 2                                                                        |
| `404 Not Found` for `@iodis-ui/...`         | The project's `.npmrc` has no `@iodis-ui:registry` line, so npm asked npmjs.org                                                                                        |
| `/mcp` shows `iodis-ui` as failed           | Run the command of `.mcp.json` in a terminal in the project folder; usually the token or `.npmrc`                                                                      |
| CI or deploy of your product cannot install | In the settings of each `@iodis-ui` package, "Manage Actions access": add your product repository; the workflow uses `GITHUB_TOKEN` with `permissions: packages: read` |

### Mixed Windows and macOS teams

`.mcp.json` has one command for everyone. Commit the variant of the majority
(`npx @iodis-ui/cli@1.0.0 ai add --platform posix` or `--platform windows`); the
others add the server for themselves only:

```sh
claude mcp add --scope local iodis-ui -- npx -y @iodis-ui/react-mcp@1.0.0
```

(on Windows: `... -- cmd /c npx -y @iodis-ui/react-mcp@1.0.0`).
