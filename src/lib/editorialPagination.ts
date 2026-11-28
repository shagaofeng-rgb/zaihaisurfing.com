export const EDITORIAL_PAGE_SIZES = [15, 30, 45] as const;

export type EditorialSearchParams = Record<string, string | string[] | undefined>;

function numericParam(value: string | string[] | undefined, fallback: number) {
  const raw = Array.isArray(value) ? value[0] : value;
  const parsed = Number(raw);
  return Number.isFinite(parsed) && parsed > 0 ? Math.floor(parsed) : fallback;
}

export function editorialPagination(totalArticles: number, searchParams?: EditorialSearchParams) {
  const defaultSize = EDITORIAL_PAGE_SIZES[0];
  const requested = numericParam(searchParams?.perPage, defaultSize);
  const perPage = EDITORIAL_PAGE_SIZES.find((size) => size === requested) ?? defaultSize;
  const totalPages = Math.max(1, Math.ceil(totalArticles / perPage));
  const page = Math.min(Math.max(numericParam(searchParams?.page, 1), 1), totalPages);
  // Only the standard, linked result pages receive their own indexing URL.
  const canonicalPage = page > 1 && searchParams?.page === String(page) && searchParams.perPage === undefined
    ? page
    : null;
  return {page, perPage, totalPages, canonicalPage};
}
