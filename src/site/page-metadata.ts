export const siteTitle = "Zachary Betz";

export function pageHead({
  title,
  description,
}: {
  title?: string;
  description?: string;
} = {}): { meta: ({ title: string } | { name: string; content: string })[] } {
  return {
    meta: [
      { title: title ? `${title} | ${siteTitle}` : siteTitle },
      ...(description ? [{ name: "description", content: description }] : []),
    ],
  };
}
