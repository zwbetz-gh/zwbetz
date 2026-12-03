import { createFileRoute } from "@tanstack/react-router";
import { posts } from "#/features/wiki/posts";
import { createRss } from "#/features/wiki/rss";

export const Route = createFileRoute("/rss.xml")({
  server: {
    handlers: {
      GET: () =>
        new Response(createRss({ posts }), {
          headers: {
            "Content-Type": "application/rss+xml; charset=utf-8",
            "Cache-Control": "public, max-age=3600",
          },
        }),
    },
  },
});
