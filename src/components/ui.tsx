export const buttonClass = `
  inline-flex min-h-10 cursor-pointer items-center justify-center
  rounded-lg border border-ink bg-accent px-4 py-2
  text-base font-semibold leading-5 text-ink no-underline
  shadow-[1px_1px_0_var(--color-ink)]
  pointer-coarse:min-h-11
  motion-safe:transition-transform
  motion-safe:enabled:hover:-translate-y-px
  motion-safe:enabled:active:translate-y-px
  disabled:cursor-not-allowed disabled:opacity-50
`;

export const secondaryButtonClass = `
  inline-flex min-h-9 cursor-pointer items-center justify-center
  rounded-md border border-line bg-transparent px-3 py-1.5
  text-sm font-medium leading-5 text-foreground no-underline
  pointer-coarse:min-h-11
  [&:not(:disabled):hover]:border-link [&:not(:disabled):hover]:bg-surface
  disabled:cursor-not-allowed disabled:opacity-50
`;

export const compactButtonClass = `
  inline-flex min-h-7 cursor-pointer items-center justify-center
  rounded-md border border-transparent bg-transparent px-2 py-1
  text-xs font-medium leading-4 text-muted no-underline
  pointer-coarse:min-h-11 pointer-coarse:min-w-11
  enabled:hover:border-line enabled:hover:bg-surface enabled:hover:text-foreground
  disabled:cursor-not-allowed disabled:opacity-50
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
