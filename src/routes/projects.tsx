import { createFileRoute } from "@tanstack/react-router";
import Markdown from "#/components/ArticleMarkdown";
import Page from "#/components/Page";
import source from "#/content/pages/projects.md?raw";
import { pageHead } from "#/site/page-metadata";

const title = "Projects";

export const Route = createFileRoute("/projects")({
  head: () => pageHead({ title }),
  component: Projects,
});

function Projects() {
  return (
    <Page title={title}>
      <h1>{title}</h1>
      <div className="prose mt-4">
        <Markdown>{source}</Markdown>
      </div>
    </Page>
  );
}
