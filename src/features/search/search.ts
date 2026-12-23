import { z } from "zod/mini";

const searchDocumentSchema = z.object({
  id: z.string(),
  url: z.string(),
  kind: z.enum(["wiki", "tool", "page"]),
  title: z.string(),
  description: z.optional(z.string()),
  text: z.string(),
  keywords: z.optional(z.array(z.string())),
});

const searchIndexSchema = z.array(searchDocumentSchema);

export type SearchDocument = z.infer<typeof searchDocumentSchema>;

export function parseSearchIndex(value: unknown): SearchDocument[] {
  const result = searchIndexSchema.safeParse(value);
  if (!result.success) {
    throw new Error("Invalid search index", { cause: result.error });
  }

  const urls = new Set<string>();
  for (const document of result.data) {
    if (
      !document.title.trim() ||
      !document.id ||
      !document.url.startsWith("/") ||
      urls.has(document.url)
    ) {
      throw new Error(`Invalid or duplicate search document: ${document.url}`);
    }
    urls.add(document.url);
  }

  return result.data;
}

function normalize(value: string): string {
  return value.toLowerCase().replace(/\s+/g, " ").trim();
}

export function searchDocuments({
  documents,
  query,
}: {
  documents: SearchDocument[];
  query: string;
}): SearchDocument[] {
  const normalized = normalize(query);
  if (!normalized) {
    return [];
  }

  const terms = [...new Set(normalized.split(" "))];

  return documents
    .flatMap((document) => {
      const title = normalize(document.title);
      const words = title.split(/[^\p{L}\p{N}_.-]+/u);
      const metadata = normalize(
        `${document.description ?? ""} ${document.keywords?.join(" ") ?? ""}`,
      );
      const text = normalize(document.text);
      let score = title === normalized ? 1000 : 0;

      for (const term of terms) {
        if (words.some((word) => word === term)) {
          score += 100;
        } else if (words.some((word) => word.startsWith(term))) {
          score += 80;
        } else if (title.includes(term)) {
          score += 60;
        } else if (metadata.includes(term)) {
          score += 30;
        } else if (text.includes(term)) {
          score += 10;
        } else {
          return [];
        }
      }

      return [{ document, score }];
    })
    .sort(
      (a, b) =>
        b.score - a.score ||
        a.document.title.localeCompare(b.document.title) ||
        a.document.url.localeCompare(b.document.url),
    )
    .map(({ document }) => document);
}

export function searchExcerpt({
  document,
  query,
}: {
  document: SearchDocument;
  query: string;
}): string {
  const text = (document.text || document.description || "")
    .replace(/\s+/g, " ")
    .trim();
  const terms = normalize(query).split(" ").filter(Boolean);
  const positions = terms
    .map((term) => text.toLowerCase().indexOf(term))
    .filter((index) => index >= 0);
  const start = positions.length ? Math.max(0, Math.min(...positions) - 45) : 0;
  const excerpt = text.slice(start, start + 180);
  return `${start ? "…" : ""}${excerpt}${start + 180 < text.length ? "…" : ""}`;
}
