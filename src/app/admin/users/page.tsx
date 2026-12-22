import Link from "next/link";
import { requireAdminPage } from "@/lib/admin-guard";
import { getToast } from "@/lib/flash";
import { paginate } from "@/lib/catalogue";
import { ADMIN_DICT } from "@/lib/admin-i18n";
import { Pagination } from "@/components/Pagination";
import { AdminShell } from "@/components/admin/AdminShell";
import { PageHeader } from "@/components/admin/PageHeader";
import { DeleteForm } from "@/components/admin/DeleteForm";

export const dynamic = "force-dynamic";

export default async function AdminUsersPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const [{ user, store }, sp] = await Promise.all([requireAdminPage(), searchParams]);
  const page = Number.parseInt(typeof sp.page === "string" ? sp.page : "1", 10);
  const users = [...store.users].sort((a, b) => a.id - b.id);
  const { items, info } = paginate(users, Number.isInteger(page) ? page : 1, 20);

  return (
    <AdminShell title="Users" heading="Users" userName={user.name} pathname="/admin/users" toast={getToast(sp)}>
      <div className="max-w-4xl">
        <PageHeader
          title="Users"
          description="Accounts with access to catalogue administration."
          className="sm:items-start"
        />

        <div className="mt-8">
          <div className="hidden overflow-x-auto sm:block">
            <table className="admin-table">
              <thead>
                <tr>
                  <th scope="col">Name</th>
                  <th scope="col">Email</th>
                  <th scope="col">Role</th>
                  <th scope="col" className="text-right">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {items.map((u) => (
                  <tr key={u.id}>
                    <td className="font-medium">{u.name}</td>
                    <td className="text-muted">{u.email}</td>
                    <td className="text-muted">{u.is_admin ? "Administrator" : "User"}</td>
                    <td>
                      <div className="flex items-center justify-end gap-4 text-caption">
                        <Link href={`/admin/users/${u.id}/edit`}>Edit</Link>
                        <DeleteForm
                          action={`/api/admin/users/${u.id}`}
                          confirm={`Delete the account for “${u.name}”?`}
                        />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="divide-y divide-border sm:hidden">
            {items.map((u) => (
              <div key={u.id} className="py-4">
                <p className="text-base text-charcoal">{u.name}</p>
                <p className="mt-1 truncate text-caption text-muted">{u.email}</p>
                <p className="mt-1 text-caption text-muted">
                  {u.is_admin ? "Administrator" : "User"}
                </p>
                <div className="mt-2 flex gap-4 text-caption">
                  <Link href={`/admin/users/${u.id}/edit`}>Edit</Link>
                  <DeleteForm action={`/api/admin/users/${u.id}`} confirm="Delete this account?" />
                </div>
              </div>
            ))}
          </div>

          <Pagination info={info} basePath="/admin/users" dict={ADMIN_DICT} />
        </div>
      </div>
    </AdminShell>
  );
}
