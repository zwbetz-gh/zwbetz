import { parseMarkdown } from "@tanstack/markdown/parser";
import { parseWikiFrontmatter } from "./frontmatter";

const files = import.meta.glob("../../content/wiki/*.md", {
  eager: true,
  query: "?raw",
  import: "default",
});

export const posts = Object.entries(files)
  .map(([path, source]) => {
    const document = parseMarkdown(source as string);
    const fields = parseWikiFrontmatter({
      source: document.frontmatter ?? "",
      path,
    });

    return {
      id: path.slice(path.lastIndexOf("/") + 1).replace(/\.md$/, ""),
      title: fields.title,
      date: fields.date,
      document,
    };
  })
  .sort((a, b) => b.date.localeCompare(a.date));
