# Zachary Betz

Run `pnpm dev` to develop and `pnpm build` to build.

Devtools are hidden by default. To show them, run `VITE_SHOW_DEVTOOLS=true pnpm dev` or add `VITE_SHOW_DEVTOOLS=true` to `.env.local` and restart the dev server. Production builds strip devtools.

Add wiki posts as Markdown files in `src/content/wiki`. The filename becomes the URL ID. Each file starts with frontmatter containing `title` and a `date` in `YYYY-MM-DD` format.
