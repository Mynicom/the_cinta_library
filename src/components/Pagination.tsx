import Link from "next/link";
import type { PaginationInfo } from "@/lib/types";
import type { Translations } from "@/lib/i18n";
import { normalizeParams } from "@/lib/catalogue";

export function Pagination({
  info,
  basePath,
  query = {},
  dict,
}: {
  info: PaginationInfo;
  basePath: string;
  query?: Record<string, string | string[] | undefined>;
  dict: Translations;
}) {
  if (info.lastPage <= 1) return null;

  const normalized = normalizeParams(query);
  const hrefFor = (page: number) => {
    const sp = new URLSearchParams();
    for (const [key, value] of Object.entries(normalized)) {
      if (key === "page" || value == null || value === "") continue;
      if (Array.isArray(value)) value.forEach((v) => sp.append(`${key}[]`, v));
      else sp.set(key, value);
    }
    sp.set("page", String(page));
    return `${basePath}?${sp.toString()}`;
  };

  return (
    <nav
      className="flex flex-col gap-4 pt-8 sm:flex-row sm:items-center sm:justify-between"
      aria-label={dict.common.pagination}
    >
      <p className="text-caption text-muted">
        {dict.common.showing}{" "}
        <strong className="font-medium text-charcoal tabular-nums">{info.from}</strong>–
        <strong className="font-medium text-charcoal tabular-nums">{info.to}</strong>{" "}
        {dict.common.of}{" "}
        <strong className="font-medium text-charcoal tabular-nums">{info.total}</strong>
      </p>
      <ul className="flex flex-wrap items-center gap-1 text-sm">
        {info.currentPage <= 1 ? (
          <li>
            <span className="inline-flex min-h-[44px] items-center px-2 text-caption text-faint" aria-disabled="true">
              {dict.common.previous}
            </span>
          </li>
        ) : (
          <li>
            <Link
              href={hrefFor(info.currentPage - 1)}
              rel="prev"
              className="inline-flex min-h-[44px] items-center px-2 text-burgundy underline-offset-4 transition-colors duration-150 hover:underline"
            >
              {dict.common.previous}
            </Link>
          </li>
        )}

        {info.pages.map((page, idx) =>
          page === "..." ? (
            <li key={`dots-${idx}`}>
              <span className="inline-flex min-h-[44px] items-center px-2 text-caption text-muted">...</span>
            </li>
          ) : page === info.currentPage ? (
            <li key={page}>
              <span
                aria-current="page"
                className="inline-flex min-h-[44px] items-center border-b border-burgundy px-2 font-medium text-charcoal"
              >
                {page}
              </span>
            </li>
          ) : (
            <li key={page}>
              <Link
                href={hrefFor(page)}
                className="inline-flex min-h-[44px] items-center px-2 text-burgundy underline-offset-4 transition-colors duration-150 hover:underline"
              >
                {page}
              </Link>
            </li>
          )
        )}

        {info.currentPage >= info.lastPage ? (
          <li>
            <span className="inline-flex min-h-[44px] items-center px-2 text-caption text-faint" aria-disabled="true">
              {dict.common.next}
            </span>
          </li>
        ) : (
          <li>
            <Link
              href={hrefFor(info.currentPage + 1)}
              rel="next"
              className="inline-flex min-h-[44px] items-center px-2 text-burgundy underline-offset-4 transition-colors duration-150 hover:underline"
            >
              {dict.common.next}
            </Link>
          </li>
        )}
      </ul>
    </nav>
  );
}
