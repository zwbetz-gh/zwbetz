import { createFileRoute, Link } from "@tanstack/react-router";
import Page from "#/components/Page";
import {
  catalogCardClass,
  listingTitleClass,
  listingDescriptionClass,
} from "#/components/ui";
import { tools as toolCatalog } from "#/features/tools/catalog";
import { pageHead } from "#/site/page-metadata";

const title = "Tools";

export const Route = createFileRoute("/tools/")({
  head: () => pageHead({ title }),
  component: Tools,
});

function Tools(): React.JSX.Element {
  const tools = Object.values(toolCatalog).sort((a, b) =>
    a.title.localeCompare(b.title),
  );

  return (
    <Page title={title}>
      <div>
        <h1>{title}</h1>
        <ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {tools.map((tool) => (
            <li key={tool.to}>
              <Link to={tool.to} className={`h-full ${catalogCardClass}`}>
                <span className="block min-w-0">
                  <span
                    className={`${listingTitleClass} flex items-baseline justify-between gap-2 font-heading text-lg text-link`}
                  >
                    <span className="flex items-center gap-2">
                      <tool.Icon
                        aria-hidden="true"
                        className="size-5 shrink-0"
                      />
                      {tool.title}
                    </span>
                    <span aria-hidden="true">→</span>
                  </span>
                  <span className={listingDescriptionClass}>
                    {tool.description}
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </Page>
  );
}
