import { Markdown } from "@tanstack/markdown/react";
import { createFileRoute } from "@tanstack/react-router";
import Page from "../components/Page";
import source from "../content/pages/family.md?raw";

export const Route = createFileRoute("/family")({ component: Family });

function Family() {
  return (
    <Page>
      <h1>{"Family"}</h1>
      <div className="prose mt-6">
        <Markdown>{source}</Markdown>
      </div>
    </Page>
  );
}
