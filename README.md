# Max Verstappen Biodata (Standalone)

Self-contained copy of the Max Verstappen biodata page powered by Lenis `1.3.30`, with no dependency on the parent `lenis-main` repository.

## Run locally

Using Node.js:

```bash
node server.mjs
```

Or:

```bash
npm start
```

Then open `http://127.0.0.1:4173/`. You can override the port with `PORT=8080 node server.mjs`.

## Static hosting

All assets and the browser-ready Lenis ESM modules (`./lenis/`) are included locally using relative paths, so you can also serve this folder directly with any static file server or hosting provider (e.g. `npx serve`, `python -m http.server`, GitHub Pages, Netlify, or Vercel).
