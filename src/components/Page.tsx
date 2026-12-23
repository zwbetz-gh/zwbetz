import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import type { BreadcrumbAncestor } from "#/site/page-metadata";

export default function Page({
  children,
  title,
  ancestors = [],
}: {
  children: ReactNode;
  title?: string;
  ancestors?: BreadcrumbAncestor[];
}): React.JSX.Element {
  return (
    <main className="w-full px-4 pt-6 pb-8 sm:px-6 sm:pt-8 sm:pb-10 lg:px-8">
      {title && ancestors.length > 0 && (
        <nav aria-label="Breadcrumb" className="mb-3 text-sm text-muted">
          <ol className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
            {ancestors.map((ancestor) => (
              <li key={ancestor.to} className="flex items-baseline gap-2">
                <Link to={ancestor.to}>{ancestor.title}</Link>
                <span aria-hidden="true">/</span>
              </li>
            ))}
            <li aria-current="page">{title}</li>
          </ol>
        </nav>
      )}
      {children}
    </main>
  );
}
