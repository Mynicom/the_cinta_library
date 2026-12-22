import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdminPage } from "@/lib/admin-guard";
import { getToast } from "@/lib/flash";
import { paginate } from "@/lib/catalogue";
import { ADMIN_DICT } from "@/lib/admin-i18n";
import { VOCABULARY_TYPES } from "@/lib/registry";
import type { Store, VocabType } from "@/lib/types";
import { Pagination } from "@/components/Pagination";
import { AdminShell } from "@/components/admin/AdminShell";
import { PageHeader } from "@/components/admin/PageHeader";
import { DeleteForm } from "@/components/admin/DeleteForm";

export const dynamic = "force-dynamic";

export default async function AdminVocabularyIndexPage({
  params,
  searchParams,
}: {
  params: Promise<{ type: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const [{ user, store }, { type }, sp] = await Promise.all([
    requireAdminPage(),
    params,
    searchParams,
  ]);
  if (!(type in VOCABULARY_TYPES)) notFound();
  const config = VOCABULARY_TYPES[type as VocabType];
  const entries = store[config.storeKey] as Store[typeof config.storeKey];
  const q = typeof sp.q === "string" ? sp.q.trim() : "";
  const page = Number.parseInt(typeof sp.page === "string" ? sp.page : "1", 10);
  const lower = q.toLowerCase();

  const matched = (entries as Array<{ id: number; name: string }>)
    .filter((e) => !lower || e.name.toLowerCase().includes(lower))
    .sort((a, b) => a.name.localeCompare(b.name));
  const { items, info } = paginate(matched, Number.isInteger(page) ? page : 1, 20);

  const areaOptions = new Map(store.geographical_areas.map((a) => [a.id, a.name]));
  const cityOptions = new Map(store.cities.map((c) => [c.id, c.name]));
  const basePath = `/admin/vocabulary/${type}`;

  return (
    <AdminShell
      title={config.label}
      heading={config.label}
      userName={user.name}
      pathname={basePath}
      toast={getToast(sp)}
    >
      <div className="max-w-4xl">
        <PageHeader
          title={config.label}
          description={`${matched.length} ${matched.length === 1 ? "term" : "terms"} in this list.`}
          actions={
            <>
              <form action={basePath} method="GET" className="flex gap-2" role="search">
                <label className="sr-only" htmlFor="vocab-q">
                  Search terms
                </label>
                <input
                  key={q}
                  id="vocab-q"
                  type="search"
                  name="q"
                  defaultValue={q}
                  placeholder="Search terms..."
                  className="input w-full sm:w-48"
                />
                <button type="submit" className="btn btn-secondary shrink-0">
                  Search
                </button>
              </form>
              <Link href={`${basePath}/new`} className="btn btn-primary shrink-0">
                Add {config.singular}
              </Link>
            </>
          }
        />

        <div className="mt-8">
          {items.length > 0 ? (
            <>
              <div className="hidden overflow-x-auto sm:block">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th scope="col">Name</th>
                      {config.fields.includes("parent_id") ? <th scope="col">Parent area</th> : null}
                      {config.fields.includes("city_id") ? <th scope="col">City</th> : null}
                      <th scope="col" className="text-right">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {items.map((entry) => {
                      const row = entry as { id: number; name: string; parent_id?: number | null; city_id?: number | null };
                      return (
                        <tr key={entry.id}>
                          <td className="font-medium">{row.name}</td>
                          {config.fields.includes("parent_id") ? (
                            <td className="text-muted">
                              {row.parent_id ? areaOptions.get(row.parent_id) ?? "—" : "—"}
                            </td>
                          ) : null}
                          {config.fields.includes("city_id") ? (
                            <td className="text-muted">
                              {row.city_id ? cityOptions.get(row.city_id) ?? "—" : "—"}
                            </td>
                          ) : null}
                          <td>
                            <div className="flex items-center justify-end gap-4 text-caption">
                              <Link href={`${basePath}/${entry.id}/edit`}>Edit</Link>
                              <DeleteForm
                                action={`/api/admin/vocabulary/${type}/${entry.id}`}
                                confirm={`Delete “${row.name}”?`}
                                extra={
                                  <label className="flex items-center gap-1 text-muted">
                                    <input
                                      type="checkbox"
                                      name="force"
                                      value="1"
                                      className="checkbox h-4 w-4"
                                    />
                                    Force
                                  </label>
                                }
                              />
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <div className="divide-y divide-border sm:hidden">
                {items.map((entry) => (
                  <div key={entry.id} className="py-4">
                    <p className="text-base text-charcoal">{entry.name}</p>
                    <div className="mt-2 flex gap-4 text-caption">
                      <Link href={`${basePath}/${entry.id}/edit`}>Edit</Link>
                      <DeleteForm
                        action={`/api/admin/vocabulary/${type}/${entry.id}`}
                        confirm={`Delete “${entry.name}”?`}
                        extra={
                          <label className="flex items-center gap-1 text-muted">
                            <input type="checkbox" name="force" value="1" className="checkbox h-4 w-4" />
                            Force
                          </label>
                        }
                      />
                    </div>
                  </div>
                ))}
              </div>

              <Pagination info={info} basePath={basePath} query={{ q }} dict={ADMIN_DICT} />
            </>
          ) : (
            <div className="empty-state">
              <p>{q ? "No terms match your search." : "This list is empty."}</p>
              <Link href={`${basePath}/new`} className="btn-link mt-4">
                Add the first term
              </Link>
            </div>
          )}
        </div>
      </div>
    </AdminShell>
  );
}
