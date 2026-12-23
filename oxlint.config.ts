import { defineConfig } from "oxlint";

export default defineConfig({
  plugins: ["typescript", "unicorn", "oxc", "react", "jsx-a11y"],
  categories: {
    correctness: "error",
  },
  options: {
    typeAware: true,
  },
  rules: {
    curly: ["error", "all"],
    "typescript/consistent-type-assertions": [
      "error",
      { assertionStyle: "never" },
    ],
    "typescript/explicit-function-return-type": [
      "error",
      { allowExpressions: true },
    ],
    "typescript/ban-ts-comment": "error",
    "typescript/consistent-type-exports": "error",
    "typescript/consistent-type-imports": "error",
    "typescript/no-deprecated": "error",
    "typescript/no-empty-object-type": "error",
    "typescript/no-explicit-any": "error",
    "typescript/no-floating-promises": [
      "error",
      {
        // The Node test runner tracks registered tests and reports their failures.
        allowForKnownSafeCalls: [
          {
            from: "package",
            package: "@types/node",
            name: ["test", "it", "describe"],
          },
        ],
      },
    ],
    "typescript/no-import-type-side-effects": "error",
    "typescript/no-inferrable-types": "error",
    "typescript/no-misused-promises": "error",
    "typescript/no-namespace": "error",
    "typescript/no-non-null-assertion": "error",
    "typescript/no-unnecessary-condition": "error",
    "typescript/no-unnecessary-type-constraint": "error",
    "typescript/no-unnecessary-type-parameters": "error",
    "typescript/no-unsafe-argument": "error",
    "typescript/no-unsafe-assignment": "error",
    "typescript/no-unsafe-call": "error",
    "typescript/no-unsafe-function-type": "error",
    "typescript/no-unsafe-member-access": "error",
    "typescript/no-unsafe-return": "error",
    "typescript/switch-exhaustiveness-check": "error",
    "react/rules-of-hooks": "error",
    "react/no-danger": "error",
    "react/react-in-jsx-scope": "off",
    "react/exhaustive-effect-dependencies": "error",
    "react/set-state-in-effect": "off",
    "jsx-a11y/prefer-tag-over-role": "off",
  },
  overrides: [
    {
      // Published JavaScript examples use CommonJS and have no TypeScript project.
      files: ["public/wiki/**/*.js"],
      rules: {
        "typescript/no-unsafe-assignment": "off",
        "typescript/no-unsafe-call": "off",
        "typescript/no-unsafe-member-access": "off",
        "typescript/no-unsafe-return": "off",
      },
    },
  ],
  env: {
    builtin: true,
  },
  ignorePatterns: ["-old-hugo/**", "src/routeTree.gen.ts"],
});
