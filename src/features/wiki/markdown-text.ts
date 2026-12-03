// Read only visible AST content, never URLs, frontmatter, IDs, or fence metadata.
export function markdownText(node: unknown): string {
  if (Array.isArray(node)) {
    return node.map(markdownText).join(" ");
  }
  if (!node || typeof node !== "object") {
    return "";
  }

  const value = node as Record<string, unknown>;
  if (value.type === "break") {
    return " ";
  }
  if (typeof value.value === "string") {
    return value.value;
  }
  if (typeof value.alt === "string") {
    return value.alt;
  }
  if (Array.isArray(value.children)) {
    const inline = [
      "paragraph",
      "heading",
      "strong",
      "emphasis",
      "strike",
      "inlineComponent",
      "link",
      "tableCell",
    ].includes(String(value.type));
    return value.children.map(markdownText).join(inline ? "" : " ");
  }
  return [value.items, value.header, value.rows].map(markdownText).join(" ");
}
