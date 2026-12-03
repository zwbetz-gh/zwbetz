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
}) {
  return (
    <main className="w-full px-5 pt-5 pb-8 sm:px-8 sm:pt-6 sm:pb-12 lg:px-12">
      {title && ancestors.length > 0 && (
        <nav aria-label="Breadcrumb" className="mb-4 text-sm text-muted">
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
