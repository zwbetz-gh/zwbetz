import { Markdown } from "@tanstack/markdown/react";
import { createFileRoute } from "@tanstack/react-router";
import Page from "../components/Page";
import source from "../content/pages/built-with.md?raw";

export const Route = createFileRoute("/built-with")({ component: BuiltWith });

function BuiltWith() {
  return (
    <Page>
      <h1>{"Built With"}</h1>
      <div className="prose mt-6">
        <Markdown>{source}</Markdown>
      </div>
    </Page>
  );
}
