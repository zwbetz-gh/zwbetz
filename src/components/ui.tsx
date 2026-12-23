export const readingColumnClass = "mx-auto max-w-[72ch]";

export const buttonClass = `
  inline-flex min-h-9 cursor-pointer items-center justify-center
  rounded-md border border-ink bg-accent px-3 py-1.5
  text-sm font-semibold leading-5 text-ink no-underline
  shadow-[2px_2px_0_var(--color-ink)]
  pointer-coarse:min-h-11
  motion-safe:transition-transform
  motion-safe:enabled:hover:-translate-y-px
  motion-safe:enabled:active:translate-y-px enabled:active:shadow-none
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
  w-full min-w-0 rounded-md border border-line
  bg-background p-3 text-foreground pointer-coarse:min-h-11
  focus:border-link focus:ring-link aria-invalid:border-danger
  focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-link
`;

export const panelClass = `
  min-w-0 rounded-lg border border-line
  bg-surface/60 p-4
`;

// Shared by wiki, tools, and search; keep layout-specific classes at the call site.
export const listingClass = "divide-y divide-dashed divide-line";

export const listingRowClass = `
  rounded-lg px-3 py-3 pointer-coarse:min-h-11 no-underline
  hover:bg-surface focus-visible:bg-surface
  focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-link
`;

export const listingTitleClass = "block font-semibold";

export const listingDescriptionClass = "mt-1 line-clamp-2 text-sm text-muted";

export const toolbarControlClass = `
  inline-flex min-h-9 cursor-pointer items-center justify-center rounded-md
  border border-toolbar-line px-3 py-1.5 text-sm font-semibold text-toolbar-text
  hover:border-accent hover:bg-white/10 pointer-coarse:min-h-11
  focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent
`;

export const catalogCardClass = `
  block min-w-0 rounded-lg border border-line bg-surface/60 p-4
  text-foreground no-underline hover:border-link
  hover:bg-surface focus-visible:outline-2 focus-visible:outline-offset-4
  focus-visible:outline-link motion-safe:transition-colors
`;
