# Zachary Betz

Run `pnpm dev` to develop and `pnpm build` to build.

Devtools are hidden by default. To show them, run `VITE_SHOW_DEVTOOLS=true pnpm dev` or add `VITE_SHOW_DEVTOOLS=true` to `.env.local` and restart the dev server. Production builds strip devtools.

Add wiki posts as Markdown files in `src/content/wiki`. The filename becomes the URL ID. Each file starts with frontmatter containing `title` and a `date` in `YYYY-MM-DD` format.

Site-wide search opens from the header or with `⌘K` / `Ctrl+K`. It searches wiki bodies (including code), tool descriptions and keywords, and public Markdown pages. Queries stay in the browser; the index downloads on first open.

The Vite plugin in `scripts/search-index.ts` generates `/search-index.json` during builds and reads current content for each index request in development. Wiki and page Markdown files are included automatically; `home.md` maps to `/`. Add tools to `src/features/tools/catalog.ts` and use their catalog entry in the route. The catalog also powers the tools listing. New content types can contribute `SearchDocument` records in `buildSearchIndex`; duplicate URLs or missing titles fail the build. Rebuild and deploy to publish index updates.

## Development checks

Run `pnpm ok` to generate routes, lint, format, type check, build, and run tests. `pnpm lint` and `pnpm format` both write changes. Use `pnpm lint` for safe lint fixes and `pnpm format` to format files and sort imports. Lint problems that cannot be fixed automatically still fail the command.

Formatting uses Oxfmt with two spaces, double quotes, and import sorting. Both Oxfmt and Oxlint exclude `-old-hugo` and the generated `src/routeTree.gen.ts`, in addition to Git-ignored files. Markdown frontmatter and Tailwind CSS are included in formatting.

Oxlint enables correctness rules from its TypeScript, Unicorn, Oxc, React, and accessibility plugins, plus mandatory braces, effect dependencies, rules of hooks, and dangerous HTML checks. These rules replace Biome's recommended preset but are not an exact equivalent: Biome-specific rules and non-JavaScript linting are not carried over. Type-aware linting is not enabled. The automatic JSX runtime needs no React import; synchronous effect state updates and `role="status"` remain allowed. The intentional search retry dependency and static theme script keep documented inline exceptions.

Type checking uses the pinned `tsrs` compiler with the existing `tsconfig.json`. The pinned tsrs release is a beta; compare diagnostics with the matching upstream TypeScript version when upgrading it. TanStack's `tsr generate` continues to generate routes.

For VS Code, install the Oxc extension (`oxc.oxc-vscode`). Workspace settings enable formatting and safe lint fixes on save. TypeScript language services continue to use the editor's existing setup.
