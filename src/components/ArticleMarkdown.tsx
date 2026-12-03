import { Markdown, type MarkdownProps } from "@tanstack/markdown/react";
import {
  Children,
  type ComponentPropsWithoutRef,
  isValidElement,
  type ReactNode,
} from "react";
import CopyButton from "./CopyButton";

function textContent(children: ReactNode): string {
  return Children.toArray(children)
    .map((child) => {
      if (typeof child === "string" || typeof child === "number") {
        return String(child);
      }

      return isValidElement<{ children?: ReactNode }>(child)
        ? textContent(child.props.children)
        : "";
    })
    .join("");
}

function CodeBlock(props: ComponentPropsWithoutRef<"pre">) {
  const text = textContent(props.children);

  return (
    <div className="code-block not-prose">
      <div className="flex justify-end">
        <CopyButton key={text} text={text} label="Copy code" compact />
      </div>
      <pre {...props} />
    </div>
  );
}

export default function ArticleMarkdown({
  children,
}: Pick<MarkdownProps, "children">) {
  return (
    <Markdown
      components={{
        pre: CodeBlock,
        a: (props) => (
          <a
            {...props}
            href={props.href}
            aria-label={
              props.className === "heading-anchor"
                ? "Link to this section"
                : undefined
            }
          />
        ),
      }}
      headingAnchors={{
        content: "#",
        className: "heading-anchor",
        ariaHidden: false,
        tabIndex: 0,
      }}
    >
      {children}
    </Markdown>
  );
}
