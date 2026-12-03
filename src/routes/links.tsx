import { createFileRoute } from "@tanstack/react-router";
import Markdown from "#/components/ArticleMarkdown";
import Page from "#/components/Page";
import source from "#/content/pages/links.md?raw";
import { pageHead } from "#/site/page-metadata";

const title = "Links";

export const Route = createFileRoute("/links")({
  head: () => pageHead({ title }),
  component: Links,
});

function Links() {
  return (
    <Page title={title}>
      <h1>{title}</h1>
      <div className="prose mt-4">
        <Markdown>{source}</Markdown>
      </div>
    </Page>
  );
}
