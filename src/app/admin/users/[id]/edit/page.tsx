import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdminPage } from "@/lib/admin-guard";
import { getErrors, getToast } from "@/lib/flash";
import { AdminShell } from "@/components/admin/AdminShell";

export const dynamic = "force-dynamic";

export default async function AdminEditUserPage({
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
  const target = store.users.find((u) => u.id === Number.parseInt(id, 10));
  if (!target) notFound();
  const errors = getErrors(sp);

  return (
    <AdminShell title="Edit user" heading="Edit user" userName={user.name} pathname={`/admin/users/${target.id}/edit`} toast={getToast(sp)}>
      <div className="max-w-xl">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-border pb-6">
          <div>
            <h2 className="section-heading">{target.name}</h2>
            <p className="mt-2 text-sm text-muted">Users</p>
          </div>
          <Link href="/admin/users" className="text-sm text-muted hover:text-burgundy">
            ← Back to users
          </Link>
        </div>

        {errors.length > 0 ? (
          <div className="notice mt-6" role="alert">
            <ul className="list-inside list-disc space-y-1">
              {errors.map((err, idx) => (
                <li key={idx}>{err}</li>
              ))}
            </ul>
          </div>
        ) : null}

        <form
          key={target.id}
          method="POST"
          action={`/api/admin/users/${target.id}`}
          className="mt-10 space-y-6"
        >
          <input type="hidden" name="_method" value="PUT" />

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="name" className="field-label">
                Name *
              </label>
              <input
                id="name"
                type="text"
                name="name"
                required
                defaultValue={target.name}
                className="input"
              />
            </div>
            <div>
              <label htmlFor="email" className="field-label">
                Email address *
              </label>
              <input
                id="email"
                type="email"
                name="email"
                required
                defaultValue={target.email}
                className="input"
              />
            </div>
          </div>

          <label className="flex items-start gap-3 border-t border-border pt-6 text-sm text-charcoal">
            <input
              type="checkbox"
              name="is_admin"
              value="1"
              defaultChecked={target.is_admin}
              className="checkbox mt-0.5"
            />
            <span>
              Administrator access
              <span className="block text-caption text-muted">
                Can manage catalogue records and vocabulary.
              </span>
            </span>
          </label>

          <div className="border-t border-border pt-6">
            <h3 className="field-label">Change password</h3>
            <p className="field-hint">Leave blank to keep the current password.</p>
            <div className="mt-4">
              <label htmlFor="password" className="sr-only">
                New password
              </label>
              <input
                id="password"
                type="password"
                name="password"
                autoComplete="new-password"
                className="input"
                placeholder="New password"
              />
            </div>
          </div>

          <div className="flex items-center justify-between border-t border-border pt-6">
            <Link href="/admin/users" className="text-sm text-muted hover:text-burgundy">
              Cancel
            </Link>
            <button type="submit" className="btn btn-primary px-8">
              Save changes
            </button>
          </div>
        </form>
      </div>
    </AdminShell>
  );
}
