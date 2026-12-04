import { Link } from "@tanstack/react-router";
import { type MouseEvent, useRef } from "react";
import SiteSearch from "./SiteSearch";
import ThemeToggle from "./ThemeToggle";

const navClass =
  "inline-flex min-h-9 pointer-coarse:min-h-11 w-full items-center rounded-lg border border-transparent px-3 py-1.5 text-sm font-semibold text-[#faf7ef] no-underline hover:bg-accent hover:text-ink active:bg-accent active:text-ink focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent md:w-auto [&[aria-current=page]]:border-ink [&[aria-current=page]]:bg-accent [&[aria-current=page]]:text-ink";

export default function Header() {
  const menuRef = useRef<HTMLDetailsElement>(null);
  const toggleRef = useRef<HTMLElement>(null);

  function closeMenu(event: MouseEvent<HTMLAnchorElement>) {
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      !window.matchMedia("(width < 48rem)").matches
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
        <div className="flex flex-col gap-2 pt-2 md:flex-row md:items-center md:justify-between md:gap-4 md:pt-0">
          <nav
            aria-label="Main navigation"
            className="flex flex-col gap-1 md:flex-1 md:flex-row"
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
          <div className="border-accent/30 max-md:border-t max-md:border-dashed max-md:pt-2 md:border-l md:pl-3">
            <ThemeToggle />
          </div>
          <div className="border-accent/30 max-md:border-t max-md:border-dashed max-md:pt-2">
            <SiteSearch />
          </div>
        </div>
      </details>
    </header>
  );
}
