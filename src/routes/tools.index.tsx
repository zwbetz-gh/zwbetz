import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import Page from "../components/Page";
import { pageHead } from "../page-metadata";

const title = "Tools";
const description = "Small, useful tools. Pick one and get something done.";

export const Route = createFileRoute("/tools/")({
  head: () => pageHead({ title, description }),
  component: Tools,
});

function Tools() {
  const router = useRouter();
  const tools = Object.values(router.routesById)
    .flatMap((route) => {
      const tool = route.options.staticData?.tool;
      return tool ? [{ ...tool, to: route.to }] : [];
    })
    .sort((a, b) => a.title.localeCompare(b.title));

  return (
    <Page title={title}>
      <h1>{title}</h1>
      <ul className="mt-6 divide-y divide-dashed divide-line">
        {tools.map((tool) => (
          <li key={tool.to}>
            <Link
              to={tool.to}
              className="flex items-center justify-between gap-4 rounded-lg px-3 py-3 no-underline hover:bg-surface"
            >
              <div className="min-w-0">
                <span className="text-xl font-bold">{tool.title}</span>
                <p className="mt-1 text-base text-muted">{tool.description}</p>
              </div>
              <span aria-hidden="true" className="shrink-0 text-link">
                ↗
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </Page>
  );
}
