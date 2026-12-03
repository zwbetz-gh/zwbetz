import { Link } from "@tanstack/react-router";
import ThemeToggle from "./ThemeToggle";

const navClass =
  "rounded-lg border border-transparent px-3 py-2 font-semibold text-[#faf7ef] no-underline hover:bg-accent hover:text-ink [&[aria-current=page]]:border-ink [&[aria-current=page]]:bg-accent [&[aria-current=page]]:text-ink";

export default function Header() {
  return (
    <header className="border-b-2 border-ink bg-[#594334] px-5 py-4 sm:px-8 lg:px-12">
      <details className="header-menu mx-auto max-w-none">
        <summary className="ml-auto w-fit cursor-pointer rounded-lg border border-accent px-3 py-2 text-[#faf7ef] md:hidden">
          Menu
        </summary>
        <div className="flex flex-col gap-4 pt-4 md:flex-row md:items-center md:justify-between md:pt-0">
          <nav aria-label="Main navigation" className="flex flex-wrap gap-1">
            <Link to="/" activeOptions={{ exact: true }} className={navClass}>
              Home
            </Link>
            <Link to="/wiki" className={navClass}>
              Wiki
            </Link>
            <Link to="/tools" className={navClass}>
              Tools
            </Link>
            <Link to="/links" className={navClass}>
              Links
            </Link>
          </nav>
          <ThemeToggle />
        </div>
      </details>
    </header>
  );
}
