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
    <div className="not-prose my-4 grid min-w-0 grid-cols-[minmax(0,1fr)_auto] items-start rounded-md border border-line bg-surface">
      <pre
        {...props}
        className={`${props.className ?? ""} overflow-x-auto py-3 pr-2 pl-4 font-mono text-sm leading-relaxed`}
      />
      <div className="p-1">
        <CopyButton key={text} text={text} iconOnly />
      </div>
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
