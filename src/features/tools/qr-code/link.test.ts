import assert from "node:assert/strict";
import { test } from "node:test";
import { linkPayload } from "./link.ts";

test("Links default to HTTPS and preserve paths, queries, and fragments", () => {
  assert.equal(
    linkPayload("  example.com/path?q=hello#top  "),
    "https://example.com/path?q=hello#top",
  );
  assert.equal(linkPayload("localhost:3000"), "https://localhost:3000/");
});

test("Links preserve explicit HTTP and HTTPS protocols", () => {
  assert.equal(linkPayload("http://example.com"), "http://example.com/");
  assert.equal(linkPayload("https://example.com"), "https://example.com/");
});

test("Links reject invalid URLs and unsupported protocols", () => {
  for (const input of [
    "",
    "hello world",
    "/path",
    "https://",
    "ftp://example.com",
    "mailto:hello@example.com",
  ]) {
    assert.equal(linkPayload(input), null);
  }
});
