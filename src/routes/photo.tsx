import { createFileRoute } from "@tanstack/react-router";
import Markdown from "#/components/ArticleMarkdown";
import Page from "#/components/Page";
import source from "#/content/pages/photo.md?raw";
import { pageHead } from "#/site/page-metadata";

const title = "Photo";

export const Route = createFileRoute("/photo")({
  head: () => pageHead({ title }),
  component: Photo,
});

function Photo() {
  return (
    <Page title={title}>
      <h1>{title}</h1>
      <div className="prose mt-6">
        <Markdown>{source}</Markdown>
      </div>
    </Page>
  );
}
