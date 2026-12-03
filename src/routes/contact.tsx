import { createFileRoute } from "@tanstack/react-router";
import Markdown from "#/components/ArticleMarkdown";
import Page from "#/components/Page";
import source from "#/content/pages/contact.md?raw";
import { pageHead } from "#/site/page-metadata";

const title = "Contact";

export const Route = createFileRoute("/contact")({
  head: () => pageHead({ title }),
  component: Contact,
});

function Contact() {
  return (
    <Page title={title}>
      <h1>{title}</h1>
      <div className="prose mt-6">
        <Markdown>{source}</Markdown>
      </div>
    </Page>
  );
}
