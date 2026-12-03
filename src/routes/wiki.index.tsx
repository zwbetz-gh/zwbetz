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
      <ul className="mt-4 divide-y divide-dashed divide-line">
        {posts.map((post) => (
          <li key={post.id}>
            <Link
              to="/wiki/$id"
              params={{ id: post.id }}
              className="grid items-baseline gap-1 rounded-lg px-3 py-3 pointer-coarse:min-h-11 no-underline hover:bg-surface sm:grid-cols-[6rem_1fr] sm:gap-3"
            >
              <time
                className="font-mono text-sm text-muted"
                dateTime={post.date}
              >
                {post.date}
              </time>
              <span className="min-w-0">
                <span className="block font-semibold">{post.title}</span>
                {post.description && (
                  <span className="mt-1 line-clamp-2 text-sm text-muted">
                    {post.description}
                  </span>
                )}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </Page>
  );
}
