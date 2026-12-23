import { createFileRoute } from "@tanstack/react-router";
import Markdown from "#/components/ArticleMarkdown";
import Page from "#/components/Page";
import { readingColumnClass } from "#/components/ui";
import source from "#/content/pages/links.md?raw";
import { pageHead } from "#/site/page-metadata";

const title = "Links";

export const Route = createFileRoute("/links")({
  head: () => pageHead({ title }),
  component: Links,
});

function Links(): React.JSX.Element {
  return (
    <Page title={title}>
      <div className={readingColumnClass}>
        <h1>{title}</h1>
        <div className="prose mt-4">
          <Markdown>{source}</Markdown>
        </div>
      </div>
    </Page>
  );
}
