import { readdir, readFile } from "node:fs/promises";
import { parseMarkdown } from "@tanstack/markdown/parser";
import { parseYAML } from "confbox";
import type { Plugin } from "vite";
import type { SearchDocument } from "../src/features/search/search.ts";
import { tools } from "../src/features/tools/catalog.ts";
import { parseWikiFrontmatter } from "../src/features/wiki/frontmatter.ts";

// Read only visible AST content, never URLs, frontmatter, IDs, or fence metadata.
export function markdownText(node: unknown): string {
  if (Array.isArray(node)) {
    return node.map(markdownText).join(" ");
  }
  if (!node || typeof node !== "object") {
    return "";
  }

  const value = node as Record<string, unknown>;
  if (value.type === "break") {
    return " ";
  }
  if (typeof value.value === "string") {
    return value.value;
  }
  if (typeof value.alt === "string") {
    return value.alt;
  }
  if (Array.isArray(value.children)) {
    const inline = [
      "paragraph",
      "heading",
      "strong",
      "emphasis",
      "strike",
      "inlineComponent",
      "link",
      "tableCell",
    ].includes(String(value.type));
    return value.children.map(markdownText).join(inline ? "" : " ");
  }
  return [value.items, value.header, value.rows].map(markdownText).join(" ");
}

export function validateDocuments(documents: SearchDocument[]) {
  const urls = new Set<string>();
  for (const document of documents) {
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
  return documents.sort((a, b) => a.url.localeCompare(b.url));
}

export async function buildSearchIndex() {
  const documents: SearchDocument[] = Object.values(tools).map((tool) => ({
    id: tool.to,
    url: tool.to,
    kind: "tool",
    title: tool.title,
    description: tool.description,
    keywords: tool.keywords,
    text: tool.description,
  }));

  for (const kind of ["wiki", "pages"] as const) {
    const directory = new URL(`../src/content/${kind}/`, import.meta.url);
    const filenames = (await readdir(directory))
      .filter((name) => name.endsWith(".md"))
      .sort();
    for (const filename of filenames) {
      const source = await readFile(new URL(filename, directory), "utf8");
      const document = parseMarkdown(source);
      const slug = filename.replace(/\.md$/, "");
      let title: string;
      if (kind === "wiki") {
        title = parseWikiFrontmatter({
          source: document.frontmatter ?? "",
          path: filename,
        }).title;
      } else {
        const fields = parseYAML(document.frontmatter ?? "") as {
          title?: unknown;
        } | null;
        if (typeof fields?.title !== "string") {
          throw new Error(`Missing page title: ${filename}`);
        }
        title = fields.title;
      }
      const url =
        kind === "wiki" ? `/wiki/${slug}` : slug === "home" ? "/" : `/${slug}`;
      documents.push({
        id: url,
        url,
        kind: kind === "wiki" ? "wiki" : "page",
        title,
        text: markdownText(document).replace(/\s+/g, " ").trim(),
      });
    }
  }

  documents.push(
    {
      id: "/wiki",
      url: "/wiki",
      kind: "page",
      title: "Wiki",
      text: "Notes, recipes, references, and things worth keeping.",
    },
    {
      id: "/tools",
      url: "/tools",
      kind: "page",
      title: "Tools",
      text: "Small, useful tools. Pick one and get something done.",
    },
  );
  return validateDocuments(documents);
}

export function searchIndexPlugin(): Plugin {
  let building = false;
  return {
    name: "site-search-index",
    configResolved(config) {
      building = config.command === "build";
    },
    async buildStart() {
      if (building) {
        this.emitFile({
          type: "asset",
          fileName: "search-index.json",
          source: JSON.stringify(await buildSearchIndex()),
        });
      }
    },
    configureServer(server) {
      server.middlewares.use(
        "/search-index.json",
        async (_request, response, next) => {
          try {
            response.setHeader(
              "Content-Type",
              "application/json; charset=utf-8",
            );
            response.setHeader("Cache-Control", "no-store");
            response.end(JSON.stringify(await buildSearchIndex()));
          } catch (error) {
            next(error);
          }
        },
      );
    },
  };
}
