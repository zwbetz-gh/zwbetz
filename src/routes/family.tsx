import { createFileRoute } from "@tanstack/react-router";
import Markdown from "#/components/ArticleMarkdown";
import Page from "#/components/Page";
import source from "#/content/pages/family.md?raw";
import { pageHead } from "#/site/page-metadata";

const title = "Family";

export const Route = createFileRoute("/family")({
  head: () => pageHead({ title }),
  component: Family,
});

function Family() {
  return (
    <Page title={title}>
      <h1>{title}</h1>
      <div className="prose mt-6">
        <Markdown>{source}</Markdown>
      </div>
    </Page>
  );
}
