# Thanuwa

Free guitar lessons, Sinhala and English songs, and practice tools for Sri Lanka.
This repository turns the single-file prototype (`prototype/thanuwa_index.html`) into a production web app.
See [`docs/PLAN.md`](docs/PLAN.md) for the architecture, database schema and roadmap.

## Run locally

Requires Node.js 22 or newer.

```bash
npm install
```

```bash
npm run dev
```

Then open http://localhost:5173.

## Scripts

| Command                   | What it does                                                                               |
| ------------------------- | ------------------------------------------------------------------------------------------ |
| `npm run dev`             | Development server with hot reload                                                         |
| `npm run build`           | Type-check and build to `dist/`                                                            |
| `npm run build:preview`   | Build a private preview to `dist-preview/` (relative paths, opens from any folder or link) |
| `npm run preview`         | Serve the production build on port 4173                                                    |
| `npm run lint`            | ESLint and Prettier check                                                                  |
| `npm run format`          | Format all files with Prettier                                                             |
| `npm test`                | Unit and prototype-parity tests (Vitest)                                                   |
| `npm run e2e`             | Playwright end-to-end and visual tests (builds must exist: run `npm run build` first)      |
| `npm run visual:baseline` | Re-record the reference screenshots from the prototype                                     |

## Visual comparison with the prototype

`tests/visual/__screenshots__/` holds screenshots of the original prototype at 360 px and 1280 px.
The `app-*` Playwright projects render the new app and must match them within 1% of pixels.

Font rendering differs between machines, so CI re-records these screenshots from
`prototype/thanuwa_index.html` on its own runner before comparing. On your own machine, run
`npm run visual:baseline` once before `npm run e2e` if the visual tests fail on every page.

## Private preview

`npm run build:preview` builds into `dist-preview/` with a relative base path. The app works out its
prefix from the address it is loaded at, so the build can be opened from any folder or private link.
The current private preview is a Claude artifact visible only to its owner.

## Hosting (GitHub Pages)

`.github/workflows/deploy.yml` publishes the site to `https://kavinperera.github.io/thanuwa/`. It runs by
hand only for now (Actions tab: "Deploy to GitHub Pages" → Run workflow), because the repository is private
and a GitHub Pages site on a free plan is public. The workflow file says how to deploy after every green CI run.

- One-time set-up: repository **Settings → Pages → Build and deployment → Source: GitHub Actions**.
  GitHub Pages needs a public repository, or a paid plan for a private one.
- The build uses the base path `/thanuwa/`. All app code uses root paths such as `/songs`; `src/base.ts`
  adds and removes the prefix. With a custom domain (e.g. thanuwa.lk) the base path becomes `/`
  automatically.
- GitHub Pages has no URL rewrites, so the workflow copies `index.html` to `404.html`. Links such as
  `/thanuwa/songs/kawada-ho` then load the app (with an HTTP 404 status until pre-rendered pages arrive in
  a later phase).

## Environment variables

Phase 1 needs none. Copy `.env.example` to `.env.local` when later phases add them.
Never commit `.env` files or secrets.

| Variable                 | Needed from | Secret?                                                | Purpose              |
| ------------------------ | ----------- | ------------------------------------------------------ | -------------------- |
| `VITE_SUPABASE_URL`      | Phase 2     | No                                                     | Supabase project URL |
| `VITE_SUPABASE_ANON_KEY` | Phase 2     | No (public by design, protected by Row Level Security) | Supabase client key  |
