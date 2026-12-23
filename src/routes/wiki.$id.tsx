import { collectMarkdownHeadings } from "@tanstack/markdown/extensions/headings";
import { createFileRoute, notFound } from "@tanstack/react-router";
import Markdown from "#/components/ArticleMarkdown";
import Page from "#/components/Page";
import { readingColumnClass } from "#/components/ui";
import { posts } from "#/features/wiki/posts";
import { pageHead } from "#/site/page-metadata";

export const Route = createFileRoute("/wiki/$id")({
  loader: ({ params }) => {
    const post = posts.find((p) => p.id === params.id);

    if (!post) {
      throw notFound();
    }

    return post;
  },
  head: ({ loaderData }) =>
    pageHead({ title: loaderData?.title ?? "Page not found" }),
  component: Post,
});

function Post(): React.JSX.Element {
  const post = Route.useLoaderData();
  const headings = collectMarkdownHeadings(post.document).filter(
    (heading) => heading.level <= 3,
  );

  return (
    <Page title={post.title} ancestors={[{ title: "Wiki", to: "/wiki" }]}>
      <article className={readingColumnClass}>
        <h1>{post.title}</h1>

        <time
          className="block border-b border-dashed border-line pb-4 font-mono text-sm text-muted"
          dateTime={post.date}
        >
          {post.date}
        </time>

        {headings.length >= 4 && (
          <nav
            aria-label="Table of contents"
            className="mt-4 rounded-xl border border-line bg-surface/40 p-4"
          >
            <details key={post.id}>
              <summary className="cursor-pointer font-semibold">
                On this page
              </summary>

              <ul className="mt-3 grid gap-2 text-base">
                {headings.map((heading) => (
                  <li
                    key={heading.id}
                    className={heading.level === 3 ? "ml-5" : undefined}
                  >
                    <a href={`#${heading.id}`}>{heading.text}</a>
                  </li>
                ))}
              </ul>
            </details>
          </nav>
        )}

        <div className="prose mt-4 [&_img]:mx-auto [&_img]:max-h-[60vh] sm:[&_img]:max-w-[min(80%,30rem)]">
          <Markdown linkImages>{post.document}</Markdown>
        </div>
      </article>
    </Page>
  );
}
