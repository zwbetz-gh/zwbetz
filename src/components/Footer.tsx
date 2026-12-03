import { Link } from "@tanstack/react-router";

export default function Footer() {
  return (
    <footer className="mx-5 flex flex-wrap items-center justify-between gap-3 border-t border-dashed border-line py-4 text-sm text-muted sm:mx-8 lg:mx-12">
      <p>Glad you stopped by. Make yourself at home.</p>
      <div className="flex gap-5">
        <a href="/rss.xml">RSS</a>
        <Link to="/links">Links</Link>
      </div>
    </footer>
  );
}
