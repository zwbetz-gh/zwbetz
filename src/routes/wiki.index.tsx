import { createFileRoute, Link } from "@tanstack/react-router";
import Page from "../components/Page";
import { pageHead } from "../page-metadata";
import { posts } from "../wiki";

const title = "Wiki";

export const Route = createFileRoute("/wiki/")({
  head: () => pageHead({ title }),
  component: Wiki,
});

function Wiki() {
  return (
    <Page title={title}>
      <h1>{title}</h1>
      <ul className="mt-6 divide-y divide-dashed divide-line">
        {posts.map((post) => (
          <li key={post.id}>
            <Link
              to="/wiki/$id"
              params={{ id: post.id }}
              className="grid items-center gap-1 rounded-lg px-3 py-3 no-underline hover:bg-surface sm:grid-cols-[8rem_1fr] sm:gap-6"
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
