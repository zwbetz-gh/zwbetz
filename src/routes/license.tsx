import { Markdown } from "@tanstack/markdown/react";
import { createFileRoute } from "@tanstack/react-router";
import Page from "../components/Page";
import source from "../content/pages/license.md?raw";

export const Route = createFileRoute("/license")({ component: License });

function License() {
  return (
    <Page>
      <h1>{"License"}</h1>
      <div className="prose mt-6">
        <Markdown>{source}</Markdown>
      </div>
    </Page>
  );
}
