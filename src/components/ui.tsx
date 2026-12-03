export const buttonClass = `
  inline-flex min-h-11 cursor-pointer items-center justify-center
  rounded-xl border-2 border-ink bg-accent px-5 py-2
  font-bold text-ink no-underline
  shadow-[2px_2px_0_var(--color-ink)]
  motion-safe:transition-transform
  motion-safe:hover:-translate-y-0.5
  motion-safe:active:translate-y-0.5
  disabled:cursor-not-allowed disabled:opacity-50
`;

export const secondaryButtonClass = `
  inline-flex min-h-11 cursor-pointer items-center justify-center
  rounded-xl border border-line bg-surface px-5 py-2
  font-semibold text-foreground no-underline
  hover:border-link
  motion-safe:transition-transform
  motion-safe:hover:-translate-y-0.5
  motion-safe:active:translate-y-0.5
`;

export const fieldClass = `
  w-full min-w-0 rounded-xl border border-line
  bg-background p-4 text-foreground
  focus:border-link focus:ring-link aria-invalid:border-danger
`;

export const panelClass = `
  min-w-0 rounded-2xl border border-line
  bg-surface/40 p-5 sm:p-6
`;
