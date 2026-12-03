import { Markdown } from "@tanstack/markdown/react";
import { createFileRoute } from "@tanstack/react-router";
import Page from "../components/Page";
import source from "../content/pages/projects.md?raw";
import { pageHead } from "../page-metadata";

const title = "Projects";

export const Route = createFileRoute("/projects")({
  head: () => pageHead({ title }),
  component: Projects,
});

function Projects() {
  return (
    <Page title={title}>
      <h1>{title}</h1>
      <div className="prose mt-6">
        <Markdown>{source}</Markdown>
      </div>
    </Page>
  );
}
