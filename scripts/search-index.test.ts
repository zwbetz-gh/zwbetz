import assert from "node:assert/strict";
import { readdir } from "node:fs/promises";
import { test } from "node:test";
import { parseMarkdown } from "@tanstack/markdown/parser";
import { tools } from "../src/features/tools/catalog.ts";
import {
  buildSearchIndex,
  markdownText,
  validateDocuments,
} from "./search-index.ts";

test("index covers all wiki files, pages, tools, and landing pages", async () => {
  const documents = await buildSearchIndex();
  for (const kind of ["wiki", "pages"] as const) {
    const files = (
      await readdir(new URL(`../src/content/${kind}/`, import.meta.url))
    ).filter((file) => file.endsWith(".md"));
    for (const file of files) {
      const slug = file.replace(/\.md$/, "");
      const url =
        kind === "wiki" ? `/wiki/${slug}` : slug === "home" ? "/" : `/${slug}`;
      assert.ok(
        documents.some((document) => document.url === url),
        url,
      );
    }
  }
  for (const tool of Object.values(tools)) {
    assert.ok(
      documents.some(
        (document) => document.url === tool.to && document.title === tool.title,
      ),
    );
  }
  assert.ok(documents.some((document) => document.url === "/wiki"));
  assert.ok(documents.some((document) => document.url === "/tools"));
  assert.deepEqual(await buildSearchIndex(), documents);
});

test("extracts headings, inline text, lists, tables, and code without metadata", () => {
  const source =
    "---\ntitle: secret-frontmatter\n---\n# Heading\n\nA **bold** [label](https://secret-url.example).\n\n- list item\n\n```sh secret-fence\npg_dump .env\n```\n\n| A | B |\n|---|---|\n| cell-a | cell-b |";
  const text = markdownText(parseMarkdown(source)).replace(/\s+/g, " ");
  for (const expected of [
    "Heading",
    "A bold label.",
    "list item",
    "pg_dump .env",
    "cell-a",
    "cell-b",
  ]) {
    assert.ok(text.includes(expected), expected);
  }
  for (const excluded of [
    "secret-frontmatter",
    "secret-url",
    "secret-fence",
    "```",
    "**",
  ]) {
    assert.ok(!text.includes(excluded), excluded);
  }
});

test("rejects duplicate URLs and missing required fields", () => {
  const document = {
    id: "/wiki",
    url: "/wiki",
    kind: "page" as const,
    title: "Wiki",
    text: "",
  };
  assert.throws(() => validateDocuments([document, document]), /duplicate/);
  assert.throws(
    () => validateDocuments([{ ...document, title: " " }]),
    /Invalid/,
  );
  assert.throws(() => validateDocuments([{ ...document, id: "" }]), /Invalid/);
});
