import { Link } from "@tanstack/react-router";

export default function Footer() {
  return (
    <footer className="mx-4 flex flex-wrap items-center justify-between gap-4 border-t border-dashed border-line py-5 text-sm text-muted sm:mx-6 sm:py-6 lg:mx-8">
      <p>Glad you stopped by. Make yourself at home.</p>
      <div className="flex gap-4">
        <a href="/rss.xml">RSS</a>
        <Link to="/links">Links</Link>
        <a href="#top">Back to top</a>
      </div>
    </footer>
  );
}
