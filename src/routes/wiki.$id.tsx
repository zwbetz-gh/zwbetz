import { Markdown } from "@tanstack/markdown/react";
import { createFileRoute, notFound } from "@tanstack/react-router";
import Page from "../components/Page";
import { posts } from "../wiki";

export const Route = createFileRoute("/wiki/$id")({
  loader: ({ params }) => {
    const post = posts.find((p) => p.id === params.id);
    if (!post) throw notFound();

    return post;
  },
  component: Post,
});

function Post() {
  const post = Route.useLoaderData();

  return (
    <Page>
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
