import { createFileRoute, Link } from "@tanstack/react-router";
import Page from "#/components/Page";
import {
  listingClass,
  listingRowClass,
  listingTitleClass,
  listingDescriptionClass,
  readingColumnClass,
} from "#/components/ui";
import { posts } from "#/features/wiki/posts";
import { pageHead } from "#/site/page-metadata";

const title = "Wiki";

export const Route = createFileRoute("/wiki/")({
  head: () => pageHead({ title }),
  component: Wiki,
});

function Wiki(): React.JSX.Element {
  return (
    <Page title={title}>
      <div className={readingColumnClass}>
        <h1>{title}</h1>
        <ul className={`mt-4 ${listingClass}`}>
          {posts.map((post) => (
            <li key={post.id}>
              <Link
                to="/wiki/$id"
                params={{ id: post.id }}
                className={`grid items-baseline gap-1 sm:grid-cols-[6rem_1fr] sm:gap-3 ${listingRowClass}`}
              >
                <time
                  className="font-mono text-sm text-muted"
                  dateTime={post.date}
                >
                  {post.date}
                </time>
                <span className="min-w-0">
                  <span className={listingTitleClass}>{post.title}</span>
                  {post.description && (
                    <span className={listingDescriptionClass}>
                      {post.description}
                    </span>
                  )}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </Page>
  );
}
