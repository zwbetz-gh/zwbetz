import { Markdown } from "@tanstack/markdown/react";
import { createFileRoute } from "@tanstack/react-router";
import Page from "../components/Page";
import source from "../content/pages/built-with.md?raw";
import { pageHead } from "../page-metadata";

const title = "Built With";

export const Route = createFileRoute("/built-with")({
  head: () => pageHead({ title }),
  component: BuiltWith,
});

function BuiltWith() {
  return (
    <Page title={title}>
      <h1>{title}</h1>
      <div className="prose mt-6">
        <Markdown>{source}</Markdown>
      </div>
    </Page>
  );
}
