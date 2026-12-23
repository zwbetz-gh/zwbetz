import { createFileRoute } from "@tanstack/react-router";
import Markdown from "#/components/ArticleMarkdown";
import Page from "#/components/Page";
import { readingColumnClass } from "#/components/ui";
import source from "#/content/pages/home.md?raw";
import { pageHead } from "#/site/page-metadata";

const title = "Home";

export const Route = createFileRoute("/")({
  head: () => pageHead(),
  component: Home,
});

function Home(): React.JSX.Element {
  return (
    <Page>
      <div className={readingColumnClass}>
        <h1>{title}</h1>
        <div className="prose mt-4">
          <Markdown>{source}</Markdown>
        </div>
      </div>
    </Page>
  );
}
