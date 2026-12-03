import { Markdown } from "@tanstack/markdown/react";
import { createFileRoute } from "@tanstack/react-router";
import Page from "../components/Page";
import source from "../content/pages/links.md?raw";

export const Route = createFileRoute("/links")({ component: Links });

function Links() {
  return (
    <Page>
      <h1>{"Links"}</h1>
      <div className="prose mt-6">
        <Markdown>{source}</Markdown>
      </div>
    </Page>
  );
}
