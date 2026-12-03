import { Markdown } from "@tanstack/markdown/react";
import { createFileRoute } from "@tanstack/react-router";
import Page from "../components/Page";
import source from "../content/pages/disclaimer.md?raw";

export const Route = createFileRoute("/disclaimer")({ component: Disclaimer });

function Disclaimer() {
  return (
    <Page>
      <h1>{"Disclaimer"}</h1>
      <div className="prose mt-6">
        <Markdown>{source}</Markdown>
      </div>
    </Page>
  );
}
