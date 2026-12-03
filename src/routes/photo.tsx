import { Markdown } from "@tanstack/markdown/react";
import { createFileRoute } from "@tanstack/react-router";
import Page from "../components/Page";
import source from "../content/pages/photo.md?raw";

export const Route = createFileRoute("/photo")({ component: Photo });

function Photo() {
  return (
    <Page>
      <h1>{"Photo"}</h1>
      <div className="prose mt-6">
        <Markdown>{source}</Markdown>
      </div>
    </Page>
  );
}
