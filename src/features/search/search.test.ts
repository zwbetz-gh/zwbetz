import assert from "node:assert/strict";
import { describe, test } from "node:test";
import {
  type SearchDocument,
  parseSearchIndex,
  searchDocuments,
  searchExcerpt,
} from "./search.ts";

const documents: SearchDocument[] = [
  {
    id: "body",
    url: "/body",
    kind: "wiki",
    title: "Database notes",
    text: "Use base64 with pg_dump and .env files.",
  },
  {
    id: "metadata",
    url: "/metadata",
    kind: "tool",
    title: "Encoder",
    description: "Encode base64 text",
    keywords: ["wifi"],
    text: "",
  },
  { id: "prefix", url: "/prefix", kind: "wiki", title: "Base64ish", text: "" },
  { id: "title", url: "/title", kind: "tool", title: "Base64 Tool", text: "" },
  { id: "exact", url: "/exact", kind: "page", title: "Base64", text: "" },
];

test("parses a valid search index with optional metadata", () => {
  const index: unknown = JSON.parse(JSON.stringify(documents));
  assert.deepEqual(parseSearchIndex(index), documents);
  assert.deepEqual(parseSearchIndex([]), []);
});

test("rejects malformed search indexes", () => {
  const document = documents[0];
  for (const index of [
    null,
    {},
    [null],
    [{}],
    [{ ...document, id: 1 }],
    [{ ...document, url: null }],
    [{ ...document, kind: "other" }],
    [{ ...document, title: [] }],
    [{ ...document, text: undefined }],
    [{ ...document, description: 123 }],
    [{ ...document, keywords: "wifi" }],
    [{ ...document, keywords: ["wifi", 123] }],
    [{ ...document, id: "" }],
    [{ ...document, title: " " }],
    [{ ...document, url: "wiki" }],
    [document, document],
  ]) {
    assert.throws(() => parseSearchIndex(index), /Invalid/);
  }
});

test("ranks exact titles, title words, prefixes, metadata, and body in order", () => {
  assert.deepEqual(
    searchDocuments({ documents, query: "  BASE64  " }).map(
      (document) => document.id,
    ),
    ["exact", "title", "prefix", "metadata", "body"],
  );
});

test("requires every query term and preserves code punctuation", () => {
  for (const query of [".env", "pg_dump", "database .env", "base64 pg_dump"]) {
    assert.deepEqual(
      searchDocuments({ documents, query }).map((document) => document.id),
      ["body"],
    );
  }
  assert.equal(
    searchDocuments({ documents, query: "base64 nonexistent" }).length,
    0,
  );
  assert.equal(searchDocuments({ documents, query: " \n " }).length, 0);
  assert.equal(searchDocuments({ documents, query: "wifi" })[0].id, "metadata");
});

test("tie breaking is stable regardless of input order", () => {
  const tied = ["/z", "/a"].map((url) => ({ ...documents[0], id: url, url }));
  assert.deepEqual(
    searchDocuments({ documents: tied, query: "database" }).map(
      (document) => document.url,
    ),
    ["/a", "/z"],
  );
});

test("excerpts show matching body text and remain plain text", () => {
  const document = {
    ...documents[0],
    text: `${"Intro. ".repeat(40)}Use <script>pg_dump</script> here. ${"More. ".repeat(40)}`,
  };
  const excerpt = searchExcerpt({ document, query: "pg_dump" });
  assert.ok(excerpt.startsWith("…"));
  assert.ok(excerpt.endsWith("…"));
  assert.ok(excerpt.includes("<script>pg_dump</script>"));
  assert.ok(excerpt.length <= 182);
});

test("handles an empty corpus, empty queries, and missing optional metadata", () => {
  assert.deepEqual(searchDocuments({ documents: [], query: "base64" }), []);
  for (const query of ["", " \t\n ", "unmatched"]) {
    assert.deepEqual(searchDocuments({ documents, query }), []);
  }
});

test("ranks a title substring below a prefix and above metadata", () => {
  const substring = {
    id: "substring",
    url: "/substring",
    kind: "wiki" as const,
    title: "MyBase64 reference",
    text: "",
  };
  assert.deepEqual(
    searchDocuments({
      documents: [...documents, substring],
      query: "base64",
    }).map((document) => document.id),
    ["exact", "title", "prefix", "substring", "metadata", "body"],
  );
});

test("normalizes whitespace in both the query and exact title matches", () => {
  const exact = { ...documents[0], title: "  Database\t NOTES  " };
  const longer = { ...documents[1], title: "Database notes reference" };
  assert.deepEqual(
    searchDocuments({ documents: [longer, exact], query: "database\n  notes" }),
    [exact, longer],
  );
});

test("repeated query words do not give one term extra ranking weight", () => {
  const alpha = { ...documents[0], title: "Alpha notes", text: "beta" };
  const beta = {
    ...documents[1],
    title: "Beta notes",
    text: "alpha",
    description: "",
  };
  assert.deepEqual(
    searchDocuments({ documents: [beta, alpha], query: "beta beta alpha" }),
    searchDocuments({ documents: [beta, alpha], query: "beta alpha" }),
  );
});

test("matches Unicode title words without requiring optional fields", () => {
  const document = { ...documents[0], title: "CAFÉ 日本語", text: "" };
  for (const query of ["café", "CAF", "日本"]) {
    assert.deepEqual(searchDocuments({ documents: [document], query }), [
      document,
    ]);
  }
});

test("breaks equal scores by title before URL without mutating input", () => {
  const zulu = { ...documents[0], title: "Zulu", url: "/a", text: "shared" };
  const alpha = { ...documents[1], title: "Alpha", url: "/z", text: "shared" };
  const input = [zulu, alpha];
  const original = structuredClone(input);
  const results = searchDocuments({ documents: input, query: "shared" });
  assert.deepEqual(results, [alpha, zulu]);
  assert.deepEqual(input, original);
  assert.equal(results[0], alpha);
});

describe("excerpt handles body and description cases", () => {
  for (const { name, text, description, query, expected } of [
    {
      name: "short body with normalized whitespace",
      text: "  Hello\n\tworld.  ",
      description: "Ignored description",
      query: "world",
      expected: "Hello world.",
    },
    {
      name: "description fallback",
      text: "",
      description: "  Tool\n description. ",
      query: "tool",
      expected: "Tool description.",
    },
    {
      name: "no body or description",
      text: "",
      query: "anything",
      expected: "",
    },
    {
      name: "exactly 180 characters",
      text: "a".repeat(180),
      query: "",
      expected: "a".repeat(180),
    },
    {
      name: "long body with an empty query",
      text: "a".repeat(181),
      query: "",
      expected: `${"a".repeat(180)}…`,
    },
    {
      name: "long body without a match",
      text: "a".repeat(181),
      query: "missing",
      expected: `${"a".repeat(180)}…`,
    },
    {
      name: "late match with only a leading ellipsis",
      text: `${"a".repeat(100)}NEEDLE end`,
      query: "needle",
      expected: `…${"a".repeat(45)}NEEDLE end`,
    },
    {
      name: "earliest matching term regardless of query order",
      text: `first ${"a".repeat(200)} last`,
      query: "last FIRST missing",
      expected: `first ${"a".repeat(174)}…`,
    },
  ]) {
    test(`excerpt handles ${name}`, () => {
      const document = { ...documents[0], text, description };
      assert.equal(searchExcerpt({ document, query }), expected);
    });
  }
});
