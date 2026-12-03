import type { FileRoutesByTo } from "./routeTree.gen";

export const siteTitle = "Zachary Betz";

export function pageHead(title?: string) {
  return { meta: [{ title: title ? `${title} | ${siteTitle}` : siteTitle }] };
}

export type BreadcrumbAncestor = {
  title: string;
  to: keyof FileRoutesByTo;
};
