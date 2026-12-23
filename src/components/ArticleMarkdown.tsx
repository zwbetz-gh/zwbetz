import { Markdown, type MarkdownProps } from "@tanstack/markdown/react";
import {
  Children,
  type ComponentPropsWithoutRef,
  createContext,
  isValidElement,
  type ReactNode,
  useContext,
} from "react";
import CopyButton from "./CopyButton";

const InsideLink = createContext(false);

function LinkedImage({
  alt = "",
  ...props
}: ComponentPropsWithoutRef<"img">): React.JSX.Element {
  const insideLink = useContext(InsideLink);
  const image = <img {...props} alt={alt} />;

  if (insideLink || !props.src) {
    return image;
  }

  return (
    <a
      href={props.src}
      aria-label={alt.trim() ? undefined : "Open original image"}
      className="focus-visible:[&>img]:outline-2 focus-visible:[&>img]:outline-offset-4 focus-visible:[&>img]:outline-link"
    >
      {image}
    </a>
  );
}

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

function CodeBlock(props: ComponentPropsWithoutRef<"pre">): React.JSX.Element {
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
  linkImages = false,
}: Pick<MarkdownProps, "children"> & {
  linkImages?: boolean;
}): React.JSX.Element {
  return (
    <Markdown
      components={{
        pre: CodeBlock,
        img: linkImages ? LinkedImage : undefined,
        a: (props: ComponentPropsWithoutRef<"a">) => (
          <a
            {...props}
            href={props.href}
            aria-label={
              props.className === "heading-anchor"
                ? "Link to this section"
                : undefined
            }
          >
            <InsideLink value={true}>{props.children}</InsideLink>
          </a>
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
