export interface HeaderBreadcrumbItem {
  label: string;
  href?: string;
}

export function getHeaderBreadcrumbs(
  _pathname: string,
  _searchParams?: Pick<URLSearchParams, "get"> | null
): HeaderBreadcrumbItem[] | null {
  return null;
}
