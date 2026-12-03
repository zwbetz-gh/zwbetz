import { createFileRoute, Link } from "@tanstack/react-router";
import Page from "../components/Page";
import { posts } from "../wiki";

export const Route = createFileRoute("/wiki/")({ component: Wiki });

function Wiki() {
  return (
    <Page>
      <h1>Wiki</h1>
      <ul className="mt-8 divide-y divide-dashed divide-line">
        {posts.map((post) => (
          <li key={post.id}>
            <Link
              to="/wiki/$id"
              params={{ id: post.id }}
              className="grid gap-1 rounded-lg px-3 py-4 no-underline hover:bg-surface sm:grid-cols-[8rem_1fr] sm:gap-6"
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
