import { createFileRoute, Link } from "@tanstack/react-router";
import Page from "#/components/Page";
import { posts } from "#/features/wiki/posts";
import { pageHead } from "#/site/page-metadata";

const title = "Wiki";

export const Route = createFileRoute("/wiki/")({
  head: () => pageHead({ title }),
  component: Wiki,
});

function Wiki() {
  return (
    <Page title={title}>
      <h1>{title}</h1>
      <p className="mt-3 text-muted">
        Follow new posts with <a href="/rss.xml">RSS</a>.
      </p>
      <ul className="mt-4 divide-y divide-dashed divide-line">
        {posts.map((post) => (
          <li key={post.id}>
            <Link
              to="/wiki/$id"
              params={{ id: post.id }}
              className="grid items-center gap-1 rounded-lg px-3 py-2 pointer-coarse:min-h-11 no-underline hover:bg-surface sm:grid-cols-[8rem_1fr] sm:gap-4"
            >
              <time
                className="font-mono text-sm text-muted"
                dateTime={post.date}
              >
                {post.date}
              </time>
              <span>{post.title}</span>
            </Link>
          </li>
        ))}
      </ul>
    </Page>
  );
}
