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
      <p className="max-w-2xl text-muted">{description}</p>
      <ul className="mt-6 grid gap-5 sm:grid-cols-2">
        {tools.map((tool) => (
          <li key={tool.to}>
            <Link
              to={tool.to}
              className="group block h-full rounded-2xl border border-line bg-surface/40 p-6 no-underline hover:border-link"
            >
              <span className="text-2xl font-bold">
                {tool.title} <span className="text-link">↗</span>
              </span>
              <p className="mt-3 text-base text-muted">{tool.description}</p>
            </Link>
          </li>
        ))}
      </ul>
    </Page>
  );
}
