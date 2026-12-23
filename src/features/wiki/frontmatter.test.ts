import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { pageFrontmatterSchema, parseWikiFrontmatter } from "./frontmatter.ts";

test("page frontmatter accepts a title without a date", () => {
  assert.deepEqual(pageFrontmatterSchema.parse({ title: "  A page  " }), {
    title: "  A page  ",
  });
});

test("page frontmatter rejects missing, blank, and non-string titles", () => {
  for (const value of [{}, { title: "  " }, { title: 123 }]) {
    assert.equal(pageFrontmatterSchema.safeParse(value).success, false);
  }
});

describe("wiki frontmatter accepts valid calendar dates", () => {
  for (const date of ["2024-02-29", "2000-02-29", "2026-12-03"]) {
    test(`wiki frontmatter accepts calendar date ${date}`, () => {
      assert.deepEqual(
        parseWikiFrontmatter({
          source: `title: A post\ndate: '${date}'`,
          path: "post.md",
        }),
        { title: "A post", date },
      );
    });
  }
});

describe("wiki frontmatter rejects invalid input with its file path", () => {
  for (const source of [
    "",
    "null",
    "a scalar",
    "[]",
    "title: [",
    "title: 123\ndate: '2026-12-03'",
    "title: '   '\ndate: '2026-12-03'",
    "title: []\ndate: '2026-12-03'",
    "title: A post",
    "title: A post\ndate: 20261203",
    ...[
      "2026-99-99",
      "2026-02-29",
      "1900-02-29",
      "2026-04-31",
      "2026-1-01",
    ].map((date) => `title: A post\ndate: '${date}'`),
  ]) {
    test(`wiki frontmatter rejects ${JSON.stringify(source)} with its file path`, () => {
      assert.throws(
        () => parseWikiFrontmatter({ source, path: "broken-post.md" }),
        /Invalid wiki frontmatter: broken-post\.md/,
      );
    });
  }
});
