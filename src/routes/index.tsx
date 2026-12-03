import { createFileRoute } from "@tanstack/react-router";
import Markdown from "#/components/ArticleMarkdown";
import Page from "#/components/Page";
import source from "#/content/pages/home.md?raw";
import { pageHead } from "#/site/page-metadata";

const title = "Home";

export const Route = createFileRoute("/")({
  head: () => pageHead(),
  component: Home,
});

function Home() {
  return (
    <Page>
      <h1>{title}</h1>
      <div className="prose mt-6">
        <Markdown>{source}</Markdown>
      </div>
    </Page>
  );
}
