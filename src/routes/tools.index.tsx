import { createFileRoute, Link } from "@tanstack/react-router";
import Page from "#/components/Page";
import { tools as toolCatalog } from "#/features/tools/catalog";
import { pageHead } from "#/site/page-metadata";

const title = "Tools";
const description = "Small, useful tools. Pick one and get something done.";

export const Route = createFileRoute("/tools/")({
  head: () => pageHead({ title, description }),
  component: Tools,
});

function Tools() {
  const tools = Object.values(toolCatalog).sort((a, b) =>
    a.title.localeCompare(b.title),
  );

  return (
    <Page title={title}>
      <h1>{title}</h1>
      <ul className="mt-4 divide-y divide-dashed divide-line">
        {tools.map((tool) => (
          <li key={tool.to}>
            <Link
              to={tool.to}
              className="block rounded-lg px-3 py-3 pointer-coarse:min-h-11 no-underline hover:bg-surface"
            >
              <span className="block min-w-0">
                <span className="block font-semibold">{tool.title}</span>
                <span className="mt-1 line-clamp-2 text-sm text-muted">
                  {tool.description}
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </Page>
  );
}
