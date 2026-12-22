import { notFound } from "next/navigation";
import { requireAdminPage } from "@/lib/admin-guard";
import { getErrors, getToast } from "@/lib/flash";
import { buildItemFormData } from "@/lib/admin-options";
import { AdminShell } from "@/components/admin/AdminShell";
import { ItemForm } from "@/components/admin/ItemForm";

export const dynamic = "force-dynamic";

export default async function AdminEditItemPage({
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
  const item = store.items.find((i) => i.id === Number.parseInt(id, 10));
  if (!item) notFound();
  const { options, selected, authorRoles } = buildItemFormData(store, item);
  const errors = getErrors(sp);

  return (
    <AdminShell
      title="Edit item"
      heading="Edit catalogue item"
      userName={user.name}
      pathname={`/admin/items/${item.id}/edit`}
      toast={getToast(sp)}
    >
      <ItemForm
        key={item.id}
        item={item}
        options={options}
        selected={selected}
        authorRoles={authorRoles}
        errors={errors}
      />
    </AdminShell>
  );
}
