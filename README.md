# Zachary Betz

Run `pnpm dev` to develop and `pnpm build` to build.

Devtools are hidden by default. To show them, run `VITE_SHOW_DEVTOOLS=true pnpm dev` or add `VITE_SHOW_DEVTOOLS=true` to `.env.local` and restart the dev server. Production builds strip devtools.

Add wiki posts as Markdown files in `src/content/wiki`. The filename becomes the URL ID. Each file starts with frontmatter containing `title` and a `date` in `YYYY-MM-DD` format.

Site-wide search opens from the header or with `⌘K` / `Ctrl+K`. It searches wiki bodies (including code), tool descriptions and keywords, and public Markdown pages. Queries stay in the browser; the index downloads on first open.

The Vite plugin in `scripts/search-index.ts` generates `/search-index.json` during builds and reads current content for each index request in development. Wiki and page Markdown files are included automatically; `home.md` maps to `/`. Add tools to `src/features/tools/catalog.ts` and use their catalog entry in the route. The catalog also powers the tools listing. New content types can contribute `SearchDocument` records in `buildSearchIndex`; duplicate URLs or missing titles fail the build. Rebuild and deploy to publish index updates.
