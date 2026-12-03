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
              className="block rounded-lg px-3 py-2 pointer-coarse:min-h-11 no-underline hover:bg-surface"
            >
              <div className="min-w-0">
                <span className="text-lg font-bold">{tool.title}</span>
                <p className="mt-1 text-base text-muted">{tool.description}</p>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </Page>
  );
}
