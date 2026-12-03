import { parseTOML, stringifyTOML } from "confbox/toml";
import { parseYAML, stringifyYAML } from "confbox/yaml";

export const formats = ["yaml", "toml", "json"] as const;

export type ConfigFormat = (typeof formats)[number];

export const examples: Record<ConfigFormat, string> = {
  yaml: "name: Tiny tools\nenabled: true\ntags:\n  - useful\n  - playful\nserver:\n  port: 3000\n",
  toml: 'name = "Tiny tools"\nenabled = true\ntags = ["useful", "playful"]\n\n[server]\nport = 3000\n',
  json: '{\n  "name": "Tiny tools",\n  "enabled": true,\n  "tags": ["useful", "playful"],\n  "server": {\n    "port": 3000\n  }\n}\n',
};

// Restrict conversion to shared data types so serializers cannot silently drop values.
function validate({
  value,
  to,
  path = "$",
  depth = 0,
}: {
  value: unknown;
  to: ConfigFormat;
  path?: string;
  depth?: number;
}): void {
  if (depth > 100) {
    throw new Error("Config is too deeply nested (maximum 100 levels).");
  }

  if (value === null) {
    if (to === "toml") {
      throw new Error(
        `${path}: TOML cannot represent null. Remove this value or choose another output format.`,
      );
    }

    return;
  }

  if (value instanceof Date) {
    throw new Error(
      `${path}: Quote dates and times in the input to preserve them as strings.`,
    );
  }

  if (typeof value === "number") {
    if (
      !Number.isFinite(value) ||
      (Number.isInteger(value) && !Number.isSafeInteger(value))
    ) {
      throw new Error(
        `${path}: Non-finite numbers and integers outside JavaScript's safe range are unsupported. Quote this value to preserve it as text.`,
      );
    }

    return;
  }

  if (typeof value === "string" || typeof value === "boolean") {
    return;
  }

  if (typeof value !== "object") {
    throw new Error(
      `${path}: Unsupported value. Use strings, booleans, finite numbers, arrays, or objects.`,
    );
  }

  for (const [key, child] of Object.entries(value)) {
    if (key === "<<") {
      throw new Error(
        `${path}: YAML merge keys are unsupported. Expand the merged values first.`,
      );
    }

    validate({
      value: child,
      to,
      path: `${path}[${JSON.stringify(key)}]`,
      depth: depth + 1,
    });
  }
}

export function convertConfig({
  input,
  from,
  to,
}: {
  input: string;
  from: ConfigFormat;
  to: ConfigFormat;
}): string {
  if (!input.trim()) {
    throw new Error("Enter a config or load an example, then convert again.");
  }

  const value: unknown =
    from === "json"
      ? JSON.parse(input)
      : from === "yaml"
        ? parseYAML(input, { maxAliases: 0 })
        : parseTOML(input);

  validate({ value, to });

  if (
    to === "toml" &&
    (value === null || typeof value !== "object" || Array.isArray(value))
  ) {
    throw new Error(
      "TOML requires an object at the top level. Wrap this value in a named property first.",
    );
  }

  const output =
    to === "json"
      ? JSON.stringify(value, null, 2)
      : to === "yaml"
        ? stringifyYAML(value, { indent: 2 })
        : stringifyTOML(value);

  // An empty TOML table has no assignments. Keep it reusable as converter input.
  return to === "toml" && !output.trim()
    ? "# Empty config\n"
    : `${output.trim()}\n`;
}
