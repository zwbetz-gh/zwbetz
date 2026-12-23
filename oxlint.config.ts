import { defineConfig } from "oxlint";

export default defineConfig({
  plugins: ["typescript", "unicorn", "oxc", "react", "jsx-a11y"],
  categories: {
    correctness: "error",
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
    "react/rules-of-hooks": "error",
    "react/no-danger": "error",
    "react/react-in-jsx-scope": "off",
    "react/exhaustive-effect-dependencies": "error",
    "react/set-state-in-effect": "off",
    "jsx-a11y/prefer-tag-over-role": "off",
  },
  env: {
    builtin: true,
  },
  ignorePatterns: ["-old-hugo/**", "src/routeTree.gen.ts"],
});
