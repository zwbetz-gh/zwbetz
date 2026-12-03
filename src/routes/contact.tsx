import { Markdown } from "@tanstack/markdown/react";
import { createFileRoute } from "@tanstack/react-router";
import Page from "../components/Page";
import source from "../content/pages/contact.md?raw";

export const Route = createFileRoute("/contact")({ component: Contact });

function Contact() {
  return (
    <Page>
      <h1>{"Contact"}</h1>
      <div className="prose mt-6">
        <Markdown>{source}</Markdown>
      </div>
    </Page>
  );
}
