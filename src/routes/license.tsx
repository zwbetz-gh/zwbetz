import { Markdown } from "@tanstack/markdown/react";
import { createFileRoute } from "@tanstack/react-router";
import Page from "../components/Page";
import source from "../content/pages/license.md?raw";
import { pageHead } from "../page-metadata";

const title = "License";

export const Route = createFileRoute("/license")({
  head: () => pageHead({ title }),
  component: License,
});

function License() {
  return (
    <Page title={title}>
      <h1>{title}</h1>
      <div className="prose mt-6">
        <Markdown>{source}</Markdown>
      </div>
    </Page>
  );
}
