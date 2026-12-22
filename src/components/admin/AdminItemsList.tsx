import Link from "next/link";
import { Pagination } from "@/components/Pagination";
import type { EnrichedItem } from "@/lib/catalogue";
import type { PaginationInfo } from "@/lib/types";
import { ADMIN_DICT } from "@/lib/admin-i18n";
import { DeleteForm } from "./DeleteForm";

export function AdminItemsList({
  items,
  pagination,
  q,
}: {
  items: EnrichedItem[];
  pagination: PaginationInfo;
  q: string;
}) {
  if (items.length === 0) {
    return (
      <div className="empty-state">
        <p>{q ? "No items match your search." : "No catalogue items yet."}</p>
        <Link href="/admin/items/new" className="btn-link mt-4">
          Add the first item
        </Link>
      </div>
    );
  }

  return (
    <>
      <div className="hidden overflow-x-auto sm:block">
        <table className="admin-table">
          <thead>
            <tr>
              <th scope="col">Title</th>
              <th scope="col">Contributors</th>
              <th scope="col">Year</th>
              <th scope="col">Type</th>
              <th scope="col" className="text-right">
                Actions
              </th>
            </tr>
          </thead>
          <tbody>
            {items.map((item) => (
              <tr key={item.id}>
                <td className="font-medium">
                  <Link href={`/admin/items/${item.id}/edit`} className="hover:text-burgundy">
                    {item.title}
                  </Link>
                </td>
                <td className="text-muted">{item.author_names || "—"}</td>
                <td className="tabular-nums text-muted">{item.publication_year ?? "—"}</td>
                <td className="text-muted">{item.itemType?.name ?? "—"}</td>
                <td>
                  <div className="flex justify-end gap-4 text-caption">
                    <Link href={`/admin/items/${item.id}`}>View</Link>
                    <Link href={`/admin/items/${item.id}/edit`}>Edit</Link>
                    <DeleteForm
                      action={`/api/admin/items/${item.id}`}
                      confirm={`Delete “${item.title}”?`}
                    />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="divide-y divide-border sm:hidden">
        {items.map((item) => (
          <div key={item.id} className="py-4">
            <p className="font-display text-base text-charcoal">{item.title}</p>
            <p className="mt-1 text-caption text-muted">
              {item.author_names || "Author not recorded"}
            </p>
            <p className="mt-1 text-caption text-muted">
              {item.publication_year ?? "n.d."} · {item.itemType?.name ?? "No type"}
            </p>
            <div className="mt-3 flex gap-4 text-caption">
              <Link href={`/admin/items/${item.id}/edit`}>Edit</Link>
              <Link href={`/admin/items/${item.id}`}>View</Link>
              <DeleteForm
                action={`/api/admin/items/${item.id}`}
                confirm={`Delete “${item.title}”?`}
                label="Delete"
              />
            </div>
          </div>
        ))}
      </div>

      <Pagination info={pagination} basePath="/admin/items" query={{ q }} dict={ADMIN_DICT} />
    </>
  );
}
