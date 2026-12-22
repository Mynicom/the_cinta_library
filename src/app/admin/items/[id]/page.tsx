import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdminPage } from "@/lib/admin-guard";
import { getToast } from "@/lib/flash";
import { enrichItem } from "@/lib/catalogue";
import { ADMIN_DICT } from "@/lib/admin-i18n";
import { AdminShell } from "@/components/admin/AdminShell";
import { Cover } from "@/components/Cover";

export const dynamic = "force-dynamic";

export default async function AdminShowItemPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const [{ user, store }, { id }, sp] = await Promise.all([
    requireAdminPage(),
    params,
    searchParams,
  ]);
  const raw = store.items.find((i) => i.id === Number.parseInt(id, 10));
  if (!raw) notFound();
  const item = enrichItem(store, raw);

  const meta: [string, string | number | null | undefined][] = [
    ["Publisher", item.publisher?.name],
    ["City", item.resolvedCity?.name],
    ["Publication year", item.publication_year],
    ["Shelf class", item.shelf_class],
    ["Item type", item.itemType?.name],
    ["Physical medium", item.physicalMedium?.name],
    ["Languages", item.languageList.map((l) => l.name).join(", ")],
    ["Series", item.seriesList.map((s) => s.name).join(", ")],
    ["Topics", item.topicList.map((t) => t.name).join(", ")],
    ["Geographical areas", item.geoList.map((g) => g.name).join(", ")],
    ["Keywords", item.keywordList.map((k) => k.name).join(", ")],
    ["Availability", item.availability_status],
  ];

  return (
    <AdminShell
      title={item.title}
      heading={item.title}
      userName={user.name}
      pathname={`/admin/items/${item.id}`}
      toast={getToast(sp)}
    >
      <div className="max-w-4xl">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border pb-6">
          <div>
            <h2 className="font-display text-heading-xl font-normal text-charcoal">{item.title}</h2>
            {item.subtitle ? <p className="mt-1 text-sm text-muted">{item.subtitle}</p> : null}
          </div>
          <div className="flex flex-wrap gap-5 text-sm">
            <Link href={`/admin/items/${item.id}/edit`}>Edit record</Link>
            <Link href={`/catalogue/${item.id}`}>View public page ↗</Link>
          </div>
        </div>

        <div className="mt-10 grid gap-10 md:grid-cols-[12rem_minmax(0,1fr)] md:gap-14">
          <div className="max-w-[11rem]">
            <Cover
              title={item.title}
              publicationYear={item.publication_year}
              coverImage={item.cover_image}
              dict={ADMIN_DICT}
            />
          </div>

          <div>
            <h3 className="text-sm font-medium text-charcoal">Contributors</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              {item.authors.length > 0 ? (
                item.authors.map((contributor, idx) => {
                  const name = store.authors.find((a) => a.id === contributor.id)?.name ?? "";
                  return (
                    <span key={contributor.id}>
                      <span className="text-charcoal">{name}</span>{" "}
                      <span>({contributor.role})</span>
                      {idx < item.authors.length - 1 ? ", " : null}
                    </span>
                  );
                })
              ) : (
                "Not recorded"
              )}
            </p>

            <dl className="mt-8 grid gap-x-8 gap-y-5 border-t border-border pt-7 sm:grid-cols-2">
              {meta.map(([label, value]) => (
                <div key={label}>
                  <dt className="meta-label">{label}</dt>
                  <dd className="meta-value">{value || "Not recorded"}</dd>
                </div>
              ))}
            </dl>

            {item.description || item.notes ? (
              <div className="mt-10 grid gap-10 border-t border-border pt-7 sm:grid-cols-2">
                {item.description ? (
                  <section>
                    <h3 className="section-heading">Description</h3>
                    <p className="mt-3 whitespace-pre-line text-sm leading-relaxed">
                      {item.description}
                    </p>
                  </section>
                ) : null}
                {item.notes ? (
                  <section>
                    <h3 className="section-heading">Notes</h3>
                    <p className="mt-3 whitespace-pre-line text-sm leading-relaxed">{item.notes}</p>
                  </section>
                ) : null}
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </AdminShell>
  );
}
