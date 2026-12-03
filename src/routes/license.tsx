import { createFileRoute } from "@tanstack/react-router";
import Markdown from "#/components/ArticleMarkdown";
import Page from "#/components/Page";
import source from "#/content/pages/license.md?raw";
import { pageHead } from "#/site/page-metadata";

const title = "License";

export const Route = createFileRoute("/license")({
  head: () => pageHead({ title }),
  component: License,
});

function License() {
  return (
    <Page title={title}>
      <h1>{title}</h1>
      <div className="prose mt-6">
        <Markdown>{source}</Markdown>
      </div>
    </Page>
  );
}
