import { Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";

function useCanScroll(): boolean {
  const [canScroll, setCanScroll] = useState(false);

  useEffect(() => {
    const update = (): void => {
      const root = document.documentElement;
      setCanScroll(root.scrollHeight > root.clientHeight);
    };

    const observer = new ResizeObserver(update);
    observer.observe(document.body);
    window.addEventListener("resize", update);
    update();

    return () => {
      observer.disconnect();
      window.removeEventListener("resize", update);
    };
  }, []);

  return canScroll;
}

export default function Footer(): React.JSX.Element {
  const canScroll = useCanScroll();

  return (
    <footer className="mx-4 flex flex-wrap items-center justify-between gap-4 border-t border-dashed border-line py-5 text-sm text-muted sm:mx-6 sm:py-6 lg:mx-8">
      <p>Glad you stopped by.</p>
      <div className="flex gap-4">
        <a href="/rss.xml">RSS</a>
        <Link to="/links">Links</Link>
        {canScroll && <a href="#top">Back to top</a>}
      </div>
    </footer>
  );
}
