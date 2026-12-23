import { Link } from "@tanstack/react-router";
import { type MouseEvent, useRef } from "react";
import SiteSearch from "./SiteSearch";
import ThemeToggle from "./ThemeToggle";
import { toolbarControlClass } from "./ui";

const navClass = `
  inline-flex min-h-9 items-center rounded-md
  border border-transparent px-3 py-1.5 text-sm font-semibold text-toolbar-text
  no-underline hover:bg-white/10 pointer-coarse:min-h-11
  focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent
  [&[aria-current=page]]:border-toolbar-line [&[aria-current=page]]:bg-white/10
  [&[aria-current=page]]:text-accent
`;

const sections = [
  { to: "/wiki", label: "Wiki" },
  { to: "/tools", label: "Tools" },
] as const;

export default function Header(): React.JSX.Element {
  const menuRef = useRef<HTMLDetailsElement>(null);
  const toggleRef = useRef<HTMLElement>(null);

  function closeMenu(event: MouseEvent<HTMLAnchorElement>): void {
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      !toggleRef.current?.getClientRects().length
    ) {
      return;
    }

    if (menuRef.current) {
      menuRef.current.open = false;
      toggleRef.current?.focus();
    }
  }

  return (
    <header className="relative z-10 border-b border-toolbar-line bg-toolbar">
      <div className="flex w-full items-start gap-2 px-4 py-3 sm:px-6 md:gap-4 lg:px-8">
        <Link
          to="/"
          aria-label="Zach's Corner — Home"
          className="inline-flex min-h-9 shrink-0 items-center rounded-md border border-ink bg-accent px-2.5 font-heading text-base font-extrabold whitespace-nowrap sm:text-xl leading-none tracking-tight text-ink no-underline shadow-[2px_2px_0_#111] hover:-translate-y-px pointer-coarse:min-h-11 focus-visible:outline-accent motion-safe:transition-transform motion-reduce:transform-none"
          onClick={closeMenu}
        >
          Zach&apos;s Corner
        </Link>
        <details
          ref={menuRef}
          className="header-menu group mx-auto min-w-0 max-w-none flex-1"
        >
          <summary
            ref={toggleRef}
            className={`${toolbarControlClass} ml-auto flex w-fit list-none group-open:bg-white/10 md:hidden`}
          >
            Menu
          </summary>
          <div className="flex flex-col gap-2 max-md:absolute max-md:inset-x-4 max-md:top-full max-md:mt-2 max-md:rounded-lg max-md:border max-md:border-toolbar-line max-md:bg-toolbar max-md:p-3 max-md:shadow-lg md:flex-row md:items-center md:justify-between md:gap-4">
            <nav
              aria-label="Main navigation"
              className="flex flex-wrap gap-1 md:flex-1 md:flex-nowrap"
            >
              {sections.map(({ to, label }) => (
                <Link key={to} to={to} className={navClass} onClick={closeMenu}>
                  {label}
                </Link>
              ))}
            </nav>
            <div className="flex flex-wrap items-center gap-2 max-md:border-t max-md:border-dashed max-md:border-toolbar-line max-md:pt-3 md:flex-nowrap">
              <ThemeToggle />
            </div>
          </div>
        </details>
        <SiteSearch />
      </div>
    </header>
  );
}
