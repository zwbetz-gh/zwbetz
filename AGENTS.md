## Values

- **Useful:** Solve real problems.
- **Simple:** Do enough. Skip the excess.
- **Playful:** Add a little delight.
- **Fast:** Keep things fast and responsive.
- **Guardrails:** Protect core assumptions. Make success easy and recovery obvious.

## Code Style

- When a function takes two or more arguments, prefer a single object parameter with named properties over positional arguments.
- Use blank lines to separate logical blocks.

## Shared UI Styles

- Reuse the Tailwind class strings in `src/components/ui.tsx` before adding duplicate styles.
- Update shared styles in one place to keep similar UI elements consistent across the site.
- Keep layout-specific details at the call site.
- Preserve visible keyboard-focus outlines when changing interactive controls.

<!-- intent-skills:start -->

## Skill Loading

Before editing files for a substantial task:

- Run `pnpm dlx @tanstack/intent@latest list` from the workspace root to see available local skills.
- If a listed skill matches the task, run `pnpm dlx @tanstack/intent@latest load <package>#<skill>` before changing files.
- Use the loaded `SKILL.md` guidance while making the change.

<!-- intent-skills:end -->
