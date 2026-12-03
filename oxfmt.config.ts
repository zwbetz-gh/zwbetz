import { defineConfig } from "oxfmt";

export default defineConfig({
  useTabs: false,
  tabWidth: 2,
  printWidth: 80,
  singleQuote: false,
  jsxSingleQuote: false,
  quoteProps: "as-needed",
  trailingComma: "all",
  semi: true,
  arrowParens: "always",
  bracketSameLine: false,
  bracketSpacing: true,
  ignorePatterns: ["-old-hugo/**", "src/routeTree.gen.ts"],
  overrides: [
    {
      files: ["**/*.md"],
      options: { embeddedLanguageFormatting: "off" },
    },
  ],
  sortImports: {
    newlinesBetween: false,
  },
});
