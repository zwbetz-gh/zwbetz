import { Link } from "@tanstack/react-router";
import { type MouseEvent, useRef } from "react";
import SiteSearch from "./SiteSearch";
import ThemeToggle from "./ThemeToggle";

const navClass =
  "inline-flex min-h-9 pointer-coarse:min-h-11 items-center rounded-lg border border-transparent px-3 py-1.5 text-sm font-semibold text-[#faf7ef] no-underline hover:bg-accent hover:text-ink active:bg-accent active:text-ink focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent [&[aria-current=page]]:border-ink [&[aria-current=page]]:bg-accent [&[aria-current=page]]:text-ink";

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
    <header className="flex items-start gap-2 border-b-2 border-ink bg-[#594334] px-4 py-3 sm:px-6 lg:px-8">
      <details
        ref={menuRef}
        className="header-menu group mx-auto min-w-0 max-w-none flex-1"
      >
        <summary
          ref={toggleRef}
          className="ml-auto min-h-9 pointer-coarse:min-h-11 w-fit cursor-pointer rounded-lg border border-accent px-3 py-1.5 text-sm font-semibold text-[#faf7ef] group-open:bg-accent group-open:text-ink active:bg-accent active:text-ink focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent md:hidden"
        >
          Menu
        </summary>
        <div className="flex flex-col gap-2 max-md:mt-3 max-md:rounded-xl max-md:bg-black/15 max-md:p-3 md:flex-row md:items-center md:justify-between md:gap-4">
          <nav
            aria-label="Main navigation"
            className="flex flex-wrap gap-1 md:flex-1 md:flex-nowrap"
          >
            <Link
              to="/"
              activeOptions={{ exact: true }}
              className={navClass}
              onClick={closeMenu}
            >
              Home
            </Link>
            <Link to="/wiki" className={navClass} onClick={closeMenu}>
              Wiki
            </Link>
            <Link to="/tools" className={navClass} onClick={closeMenu}>
              Tools
            </Link>
          </nav>
          <div className="flex flex-wrap items-center gap-2 max-md:border-t max-md:border-dashed max-md:border-accent/30 max-md:pt-3 md:flex-nowrap">
            <ThemeToggle />
            <SiteSearch />
          </div>
        </div>
      </details>
    </header>
  );
}
