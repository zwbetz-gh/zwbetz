import type { MarkdownDocument } from "@tanstack/markdown";
import { renderHtml } from "@tanstack/markdown/html";

const siteUrl = "https://zwbetz.com";

const escapeXml = (value: string): string =>
  value.replace(
    /[<>&"']/g,
    (character) =>
      ({
        "<": "&lt;",
        ">": "&gt;",
        "&": "&amp;",
        '"': "&quot;",
        "'": "&apos;",
      })[character] ?? character,
  );

// URLs in a parsed document are already sanitized. Resolve them for feed readers,
// which do not have the article's browser URL as their base.
function resolveUrl({ url, base }: { url: string; base: string }): string {
  try {
    return new URL(url, base).href;
  } catch {
    return url;
  }
}

function resolveUrls({ value, base }: { value: unknown; base: string }): void {
  if (!value || typeof value !== "object") {
    return;
  }

  if ("href" in value && typeof value.href === "string") {
    value.href = resolveUrl({ url: value.href, base });
  }
  if ("src" in value && typeof value.src === "string") {
    value.src = resolveUrl({ url: value.src, base });
  }

  for (const child of Object.values(value)) {
    resolveUrls({ value: child, base });
  }
}

export function createRss({
  posts,
}: {
  posts: {
    id: string;
    title: string;
    date: string;
    document: MarkdownDocument;
  }[];
}): string {
  const items = posts
    .map((post) => {
      const url = `${siteUrl}/wiki/${encodeURIComponent(post.id)}`;
      const document = structuredClone(post.document);

      resolveUrls({ value: document, base: url });

      const html = renderHtml(document);

      return `<item><title>${escapeXml(post.title)}</title><link>${url}</link><guid isPermaLink="true">${url}</guid><pubDate>${new Date(`${post.date}T00:00:00Z`).toUTCString()}</pubDate><description>${escapeXml(html)}</description></item>`;
    })
    .join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>Zachary Betz</title><link>${siteUrl}</link><description>Notes, recipes, and things learned along the way.</description><language>en</language><atom:link href="${siteUrl}/rss.xml" rel="self" type="application/rss+xml" />${items}</channel></rss>`;
}
