import { Markdown } from "@tanstack/markdown/react";
import { createFileRoute } from "@tanstack/react-router";
import Page from "../components/Page";
import source from "../content/pages/family.md?raw";
import { pageHead } from "../page-metadata";

const title = "Family";

export const Route = createFileRoute("/family")({
  head: () => pageHead({ title }),
  component: Family,
});

function Family() {
  return (
    <Page title={title}>
      <h1>{title}</h1>
      <div className="prose mt-6">
        <Markdown>{source}</Markdown>
      </div>
    </Page>
  );
}
