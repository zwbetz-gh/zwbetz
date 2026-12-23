import type {
  BlockNode,
  FootnoteItemNode,
  InlineNode,
  ListItemNode,
  MarkdownDocument,
  TableCellNode,
} from "@tanstack/markdown";

type MarkdownTextNode =
  | MarkdownDocument
  | BlockNode
  | InlineNode
  | ListItemNode
  | FootnoteItemNode
  | TableCellNode;

// Read only visible AST content, never URLs, frontmatter, IDs, or fence metadata.
export function markdownText(node: MarkdownTextNode | undefined): string {
  if (!node) {
    return "";
  }

  if (!("type" in node)) {
    return node.children.map(markdownText).join(" ");
  }

  switch (node.type) {
    case "break":
      return " ";
    case "text":
    case "code":
    case "inlineCode":
    case "html":
    case "inlineHtml":
      return node.value;
    case "image":
      return node.alt;
    case "paragraph":
    case "heading":
    case "strong":
    case "emphasis":
    case "strike":
    case "inlineComponent":
    case "link":
    case "tableCell":
      return node.children.map(markdownText).join("");
    case "root":
    case "blockquote":
    case "listItem":
    case "callout":
    case "component":
      return node.children.map(markdownText).join(" ");
    case "list":
    case "footnotes":
      return node.items.map(markdownText).join(" ");
    case "table":
      return [node.header, ...node.rows]
        .map((row) => row.map(markdownText).join(" "))
        .join(" ");
    case "thematicBreak":
    case "footnoteReference":
      return " ";
  }
}
