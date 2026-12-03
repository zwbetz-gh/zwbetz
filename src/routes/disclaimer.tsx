import { Markdown } from "@tanstack/markdown/react";
import { createFileRoute } from "@tanstack/react-router";
import Page from "../components/Page";
import source from "../content/pages/disclaimer.md?raw";
import { pageHead } from "../page-metadata";

const title = "Disclaimer";

export const Route = createFileRoute("/disclaimer")({
  head: () => pageHead({ title }),
  component: Disclaimer,
});

function Disclaimer() {
  return (
    <Page title={title}>
      <h1>{title}</h1>
      <div className="prose mt-6">
        <Markdown>{source}</Markdown>
      </div>
    </Page>
  );
}
