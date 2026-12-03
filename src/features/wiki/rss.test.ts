import assert from "node:assert/strict";
import { test } from "node:test";
import { parseMarkdown } from "@tanstack/markdown/parser";
import { createRss } from "./rss.ts";

test("RSS escapes XML, supplies stable dates and URLs, and renders full articles", () => {
  const xml = createRss({
    posts: [
      {
        id: "a-post",
        title: 'A & B <hello> "world"',
        date: "2026-12-02",
        document: parseMarkdown(
          "## Heading\n\n[Read more](/wiki/another)\n\n![Photo](/photo.jpg)\n\n```sh\necho '<hello>'\n```",
        ),
      },
    ],
  });

  assert.ok(xml.startsWith('<?xml version="1.0" encoding="UTF-8"?>'));
  assert.ok(xml.includes("A &amp; B &lt;hello&gt; &quot;world&quot;"));
  assert.ok(
    xml.includes(
      '<guid isPermaLink="true">https://zwbetz.com/wiki/a-post</guid>',
    ),
  );
  assert.ok(xml.includes("Wed, 02 Dec 2026 00:00:00 GMT"));
  assert.ok(xml.includes("https://zwbetz.com/wiki/another"));
  assert.ok(xml.includes("https://zwbetz.com/photo.jpg"));
  assert.ok(xml.includes("echo"));
  assert.ok(!xml.includes("<h2"));
});
