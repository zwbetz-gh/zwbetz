import { createFileRoute, Link } from "@tanstack/react-router";
import Page from "#/components/Page";
import {
  listingClass,
  listingRowClass,
  listingTitleClass,
  listingDescriptionClass,
  readingColumnClass,
} from "#/components/ui";
import { tools as toolCatalog } from "#/features/tools/catalog";
import { pageHead } from "#/site/page-metadata";

const title = "Tools";
const description = "Small, useful tools. Pick one and get something done.";

export const Route = createFileRoute("/tools/")({
  head: () => pageHead({ title, description }),
  component: Tools,
});

function Tools(): React.JSX.Element {
  const tools = Object.values(toolCatalog).sort((a, b) =>
    a.title.localeCompare(b.title),
  );

  return (
    <Page title={title}>
      <div className={readingColumnClass}>
        <h1>{title}</h1>
        <ul className={`mt-4 ${listingClass}`}>
          {tools.map((tool) => (
            <li key={tool.to}>
              <Link to={tool.to} className={`block ${listingRowClass}`}>
                <span className="block min-w-0">
                  <span className={listingTitleClass}>{tool.title}</span>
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
