## Values

- **Practical:** Build tools that help people get things done.
- **Simple:** Choose the simplest approach that meets the need.
- **Playful:** Make room for personality and small moments of delight.
- **Speed:** Keep tools fast and feedback loops short.
- **Constrains/invariants:** Make core assumptions explicit and preserve them as the system evolves. Make it easy to fall into the pit of success: provide sensible defaults, make the right path obvious, and help people recover when something goes wrong.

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
