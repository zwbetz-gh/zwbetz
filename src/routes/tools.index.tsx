import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/tools/")({
  head: () => ({ meta: [{ title: "Tools | Zachary Betz" }] }),
  component: Tools,
});

function Tools() {
  return (
    <main>
      <h1>Tools</h1>
      <p>No tools available yet.</p>
    </main>
  );
}
