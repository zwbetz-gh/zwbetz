import { createFileRoute } from "@tanstack/react-router";
import Markdown from "#/components/ArticleMarkdown";
import Page from "#/components/Page";
import { readingColumnClass } from "#/components/ui";
import source from "#/content/pages/family.md?raw";
import { pageHead } from "#/site/page-metadata";

const title = "Family";

export const Route = createFileRoute("/family")({
  head: () => pageHead({ title }),
  component: Family,
});

function Family(): React.JSX.Element {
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
