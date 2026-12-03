import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { convertBase64 } from "./base64.ts";

describe("Base64 preserves UTF-8 and whitespace", () => {
  for (const input of [
    "Hello 👋 日本語 café",
    "\uFEFFHello",
    " \tline one\nline two\r\n ",
    "",
    "x".repeat(100000),
  ]) {
    test(`Base64 preserves UTF-8 and whitespace (${input.length} characters)`, () => {
      const encoded = convertBase64({ input, action: "encode" });

      assert.equal(encoded, Buffer.from(input, "utf8").toString("base64"));
      assert.equal(convertBase64({ input: encoded, action: "decode" }), input);
    });
  }
});

test("Base64 rejects malformed input and invalid UTF-8", () => {
  assert.throws(() => convertBase64({ input: "%%%", action: "decode" }));
  assert.throws(() => convertBase64({ input: "/w==", action: "decode" }));
});
