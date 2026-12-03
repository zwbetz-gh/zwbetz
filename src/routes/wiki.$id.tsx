import { Markdown } from "@tanstack/markdown/react";
import { createFileRoute, notFound } from "@tanstack/react-router";
import Page from "../components/Page";
import { pageHead } from "../page-metadata";
import { posts } from "../wiki";

export const Route = createFileRoute("/wiki/$id")({
  loader: ({ params }) => {
    const post = posts.find((p) => p.id === params.id);
    if (!post) throw notFound();

    return post;
  },
  head: ({ loaderData }) =>
    pageHead({ title: loaderData?.title ?? "Page not found" }),
  component: Post,
});

function Post() {
  const post = Route.useLoaderData();

  return (
    <Page title={post.title} ancestors={[{ title: "Wiki", to: "/wiki" }]}>
      <article>
        <h1>{post.title}</h1>
        <time
          className="block border-b border-dashed border-line pb-6 font-mono text-sm text-muted"
          dateTime={post.date}
        >
          {post.date}
        </time>
        <div className="prose mt-6">
          <Markdown>{post.document}</Markdown>
        </div>
      </article>
    </Page>
  );
}
