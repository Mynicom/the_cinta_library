import Link from "next/link";
import { requireAdminPage } from "@/lib/admin-guard";
import { getToast } from "@/lib/flash";
import { enrichItem } from "@/lib/catalogue";
import { AdminShell } from "@/components/admin/AdminShell";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const [{ user, store }, sp] = await Promise.all([requireAdminPage(), searchParams]);
  const toast = getToast(sp);

  const counts = [
    ["Catalogue items", store.items.length, "/admin/items"],
    ["Authors", store.authors.length, "/admin/vocabulary/authors"],
    ["Publishers", store.publishers.length, "/admin/vocabulary/publishers"],
    ["Series", store.series.length, "/admin/vocabulary/series"],
    ["Topics", store.topics.length, "/admin/vocabulary/topics"],
    ["Geographical areas", store.geographical_areas.length, "/admin/vocabulary/geographical-areas"],
  ] as const;

  const recentItems = [...store.items]
    .sort((a, b) => (b.created_at || "").localeCompare(a.created_at || "") || b.id - a.id)
    .slice(0, 5)
    .map((item) => enrichItem(store, item));

  return (
    <AdminShell title="Dashboard" heading="Dashboard" userName={user.name} pathname="/admin" toast={toast}>
      <div className="max-w-5xl">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-border pb-6">
          <div>
            <h2 className="section-heading">Overview</h2>
            <p className="mt-2 text-sm text-muted">
              A snapshot of the records and vocabulary in the catalogue.
            </p>
          </div>
          <Link href="/admin/items/new" className="btn btn-primary">
            Add a new item
          </Link>
        </div>

        <div className="mt-10 grid gap-10 md:grid-cols-[minmax(0,1fr)_16rem] md:gap-16">
          <section>
            <h3 className="text-sm font-medium text-charcoal">Records</h3>
            <div className="mt-4 divide-y divide-border">
              {counts.map(([label, count, href]) => (
                <Link
                  key={href}
                  href={href}
                  className="flex items-center justify-between gap-4 py-3 text-sm hover:text-burgundy"
                >
                  <span className="text-charcoal">{label}</span>
                  <span className="tabular-nums text-muted">{count}</span>
                </Link>
              ))}
            </div>

            <h3 className="mt-10 text-sm font-medium text-charcoal">Recently added</h3>
            <div className="mt-3 divide-y divide-border">
              {recentItems.length > 0 ? (
                recentItems.map((item) => (
                  <Link key={item.id} href={`/admin/items/${item.id}/edit`} className="block py-3">
                    <span className="block text-sm text-charcoal hover:text-burgundy">
                      {item.title}
                    </span>
                    <span className="mt-0.5 block text-caption text-muted">
                      {item.author_names || "Author not recorded"}
                    </span>
                  </Link>
                ))
              ) : (
                <p className="py-4 text-sm text-muted">No catalogue items yet.</p>
              )}
            </div>
          </section>

          <section>
            <h3 className="text-sm font-medium text-charcoal">Manage vocabulary</h3>
            <ul className="mt-3 space-y-2 text-sm text-muted">
              {[
                ["languages", "Languages"],
                ["item-types", "Item types"],
                ["physical-media", "Physical media"],
                ["keywords", "Keywords"],
                ["cities", "Cities"],
              ].map(([type, label]) => (
                <li key={type}>
                  <Link href={`/admin/vocabulary/${type}`}>{label}</Link>
                </li>
              ))}
              <li>
                <Link href="/admin/users">Users</Link>
              </li>
            </ul>
            <Link href="/catalogue" className="btn-link mt-8">
              View public catalogue
            </Link>
          </section>
        </div>
      </div>
    </AdminShell>
  );
}
