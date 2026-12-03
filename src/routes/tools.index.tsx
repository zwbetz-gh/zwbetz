import { createFileRoute, Link } from "@tanstack/react-router";

export const Route = createFileRoute("/tools/")({
  head: () => ({ meta: [{ title: "Tools | Zachary Betz" }] }),
  component: Tools,
});

function Tools() {
  return (
    <main>
      <h1>Tools</h1>
      <ul>
        <li>
          <Link to="/tools/qr-code">QR Code Generator</Link> — Turn text or a
          URL into a QR code and download it as a PNG.
        </li>
      </ul>
    </main>
  );
}
