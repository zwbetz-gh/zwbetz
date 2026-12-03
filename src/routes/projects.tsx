import { Markdown } from "@tanstack/markdown/react";
import { createFileRoute } from "@tanstack/react-router";
import Page from "../components/Page";
import source from "../content/pages/projects.md?raw";

export const Route = createFileRoute("/projects")({ component: Projects });

function Projects() {
  return (
    <Page>
      <h1>{"Projects"}</h1>
      <div className="prose mt-6">
        <Markdown>{source}</Markdown>
      </div>
    </Page>
  );
}
