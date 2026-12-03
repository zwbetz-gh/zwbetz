import { createFileRoute, Link } from "@tanstack/react-router";
import Page from "../components/Page";
import { pageHead } from "../page-metadata";

const title = "Tools";

export const Route = createFileRoute("/tools/")({
  head: () => pageHead(title),
  component: Tools,
});

function Tools() {
  return (
    <Page title={title}>
      <h1>{title}</h1>
      <p className="max-w-2xl text-muted">
        Small, useful tools. Pick one and get something done.
      </p>
      <ul className="mt-8 grid gap-5 sm:grid-cols-2">
        <li>
          <Link
            to="/tools/qr-code"
            className="group block h-full rounded-2xl border border-line bg-surface/40 p-6 no-underline hover:border-link"
          >
            <span className="text-2xl font-bold">
              QR Code Generator <span className="text-link">↗</span>
            </span>
            <p className="mt-3 text-base text-muted">
              Turn text or a URL into a QR code and download it as a PNG.
            </p>
          </Link>
        </li>
        <li>
          <Link
            to="/tools/base64"
            className="group block h-full rounded-2xl border border-line bg-surface/40 p-6 no-underline hover:border-link"
          >
            <span className="text-2xl font-bold">
              Base64 Tool <span className="text-link">↗</span>
            </span>
            <p className="mt-3 text-base text-muted">
              Encode and decode text with input and output side by side.
            </p>
          </Link>
        </li>
      </ul>
    </Page>
  );
}
