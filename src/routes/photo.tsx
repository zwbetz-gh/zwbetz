import { Markdown } from "@tanstack/markdown/react";
import { createFileRoute } from "@tanstack/react-router";
import Page from "../components/Page";
import source from "../content/pages/photo.md?raw";
import { pageHead } from "../page-metadata";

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
