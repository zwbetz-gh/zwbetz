## Values

- **Useful:** Solve real problems.
- **Guardrails:** Enforce what must always be true. Make success easy and recovery obvious.
- **Simple:** Do enough. Skip the excess.
- **Fast:** Keep things fast and responsive.
- **Playful:** Add a little delight.

## Code Style

- Prefer a single object with named properties for two or more arguments.
- Separate logical blocks with blank lines.

## Shared UI Styles

- Reuse Tailwind classes from `src/components/ui.tsx`.
- Keep layout styles at the call site.
- Keep keyboard-focus outlines visible on interactive controls.

## UI Design

- Make it useful, simple, and playful.
- Reuse the theme's colors and typography.
- Use one shared accent.
- Let listings and tools fill the available width.
- Reuse the reading column for prose.
- Skip decoration, redundant navigation, and filler copy.
- Make controls and selected states clear in both themes.

<!-- intent-skills:start -->

## Skill Loading

Before editing files for a substantial task:

- Run `pnpm dlx @tanstack/intent@latest list` from the workspace root to see available local skills.
- If a listed skill matches the task, run `pnpm dlx @tanstack/intent@latest load <package>#<skill>` before changing files.
- Use the loaded `SKILL.md` guidance while making the change.

<!-- intent-skills:end -->
