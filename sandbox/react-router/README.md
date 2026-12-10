# Sandbox: React Router

React Router v7 app (server rendering) that uses `@iodis-ui/react`, with the
Emotion cache set up for SSR and `next-themes` for color mode.

## Run

From the repository root, build the packages once, then start the sandbox:

```bash
pnpm install
pnpm build
pnpm --filter react-router-ts dev
```

The app runs on http://localhost:5173. Production build:
`pnpm --filter react-router-ts build`, then
`pnpm --filter react-router-ts start`.

## Emotion cache and SSR

- `app/emotion/emotion-cache.ts` creates the Emotion cache.
- `app/emotion/emotion-server.tsx` has the server helpers and
  `app/emotion/emotion-client.tsx` the client cache provider and the style
  injection hook.
- `app/entry.server.tsx` wraps `<ServerRouter>` in `CacheProvider`, so styles
  are collected during server rendering.
- `app/entry.client.tsx` wraps hydration in `ClientCacheProvider`, so the same
  cache is used after hydration and on client navigation.
- `app/root.tsx` uses `withEmotionCache` and puts
  `<meta name="emotion-insertion-point">` in `<head>`, where Emotion inserts its
  styles. `<html>` has `suppressHydrationWarning` because `next-themes` changes
  its class on the client.

Emotion does not fully support React streaming SSR (`renderToPipeableStream`).
Styles are moved to the client cache during hydration: this avoids hydration
mismatches, but critical CSS is not extracted while streaming. See
[emotion-js/emotion#2800](https://github.com/emotion-js/emotion/issues/2800).
