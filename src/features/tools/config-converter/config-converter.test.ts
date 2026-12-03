import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { convertConfig, examples, formats } from "./config-converter.ts";

const conversionCases = formats.flatMap((from) =>
  formats.map((to) => ({ from, to })),
);

describe("preserves empty objects across formats", () => {
  for (const to of formats) {
    test(`empty object survives conversion to ${to} and back`, () => {
      const output = convertConfig({ input: "{}", from: "json", to });

      assert.ok(output.trim());
      assert.deepEqual(
        JSON.parse(convertConfig({ input: output, from: to, to: "json" })),
        {},
      );
    });
  }
});

describe("preserves nested config across formats", () => {
  for (const { from, to } of conversionCases) {
    test(`${from} to ${to} preserves nested config`, () => {
      const output = convertConfig({ input: examples[from], from, to });
      const json = convertConfig({ input: output, from: to, to: "json" });

      assert.deepEqual(JSON.parse(json), JSON.parse(examples.json));
      assert.ok(output.endsWith("\n"));
    });
  }
});

describe("preserves Unicode, multiline text, empty collections, and special keys", () => {
  for (const format of formats) {
    test(`${format} preserves Unicode, multiline text, empty collections, and special keys`, () => {
      const data = {
        text: "Hello 🌎\nsecond line\n",
        empty: {},
        list: [],
        "a.b": { ["__proto__"]: "text" },
        quoted: "true",
      };

      const output = convertConfig({
        input: JSON.stringify(data),
        from: "json",
        to: format,
      });

      assert.deepEqual(
        JSON.parse(convertConfig({ input: output, from: format, to: "json" })),
        data,
      );
    });
  }
});

const invalidCases = [
  { input: "", from: "yaml", to: "json" },
  { input: "{", from: "json", to: "yaml" },
  { input: "a: [", from: "yaml", to: "json" },
  { input: "a = [", from: "toml", to: "json" },
  { input: '{"value": null}', from: "json", to: "toml" },
  { input: "[1, 2]", from: "json", to: "toml" },
  { input: "value: .inf", from: "yaml", to: "json" },
  { input: "value: 9007199254740993", from: "yaml", to: "json" },
  { input: '{"value":9007199254740993}', from: "json", to: "yaml" },
  { input: "value = 9007199254740993", from: "toml", to: "json" },
  { input: "value = 2026-01-01", from: "toml", to: "json" },
  { input: "a: 1\n---\na: 2", from: "yaml", to: "json" },
  { input: "a: &ref [1]\nb: *ref", from: "yaml", to: "json" },
  { input: "a: !custom value", from: "yaml", to: "json" },
  { input: "a:\n  <<: {b: 1}", from: "yaml", to: "json" },
] as const;

describe("rejects invalid or unsupported config", () => {
  for (const options of invalidCases) {
    test(`rejects ${JSON.stringify(options.input)} from ${options.from} to ${options.to}`, () => {
      assert.throws(() => convertConfig(options), Error);
    });
  }
});

const scalarCases = [
  { input: "null", from: "json", to: "yaml", expected: "null\n" },
  { input: "hello", from: "yaml", to: "json", expected: '"hello"\n' },
] as const;

describe("converts scalar values", () => {
  for (const { expected, ...options } of scalarCases) {
    test(`converts scalar ${options.input} from ${options.from} to ${options.to}`, () => {
      assert.equal(convertConfig(options), expected);
    });
  }
});
