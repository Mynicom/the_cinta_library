import Link from "next/link";
import { requireAdminPage } from "@/lib/admin-guard";
import { getToast } from "@/lib/flash";
import { enrichItem, paginate } from "@/lib/catalogue";
import { AdminShell } from "@/components/admin/AdminShell";
import { PageHeader } from "@/components/admin/PageHeader";
import { AdminItemsList } from "@/components/admin/AdminItemsList";

export const dynamic = "force-dynamic";

export default async function AdminItemsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const [{ user, store }, sp] = await Promise.all([requireAdminPage(), searchParams]);
  const toast = getToast(sp);
  const q = typeof sp.q === "string" ? sp.q.trim() : "";
  const page = Number.parseInt(typeof sp.page === "string" ? sp.page : "1", 10);

  const lower = q.toLowerCase();
  const matched = store.items
    .filter((item) =>
      !lower ||
      item.title.toLowerCase().includes(lower) ||
      (item.subtitle ?? "").toLowerCase().includes(lower) ||
      (item.shelf_class ?? "").toLowerCase().includes(lower)
    )
    .sort((a, b) => a.title.localeCompare(b.title));

  const { items, info } = paginate(matched, Number.isInteger(page) ? page : 1, 20);

  return (
    <AdminShell title="Items" heading="Catalogue items" userName={user.name} pathname="/admin/items" toast={toast}>
      <div>
        <PageHeader
          title="Items"
          description={`${matched.length} ${matched.length === 1 ? "record" : "records"} in the catalogue.`}
          actions={
            <>
              <form action="/admin/items" method="GET" className="flex gap-2" role="search">
                <label className="sr-only" htmlFor="item-q">
                  Search items
                </label>
                <input
                  key={q}
                  id="item-q"
                  type="search"
                  name="q"
                  defaultValue={q}
                  placeholder="Search titles..."
                  className="input w-full sm:w-52"
                />
                <button type="submit" className="btn btn-secondary shrink-0">
                  Search
                </button>
              </form>
              <Link href="/admin/items/new" className="btn btn-primary shrink-0">
                New item
              </Link>
            </>
          }
        />
        <div className="mt-8">
          <AdminItemsList
            items={items.map((item) => enrichItem(store, item))}
            pagination={info}
            q={q}
          />
        </div>
      </div>
    </AdminShell>
  );
}
