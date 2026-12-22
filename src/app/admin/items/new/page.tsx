import { requireAdminPage } from "@/lib/admin-guard";
import { getErrors, getToast } from "@/lib/flash";
import { buildItemFormData, blankItem } from "@/lib/admin-options";
import { AdminShell } from "@/components/admin/AdminShell";
import { ItemForm } from "@/components/admin/ItemForm";

export const dynamic = "force-dynamic";

export default async function AdminNewItemPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const [{ user, store }, sp] = await Promise.all([requireAdminPage(), searchParams]);
  const { options, selected, authorRoles } = buildItemFormData(store, null);

  return (
    <AdminShell
      title="New item"
      heading="New catalogue item"
      userName={user.name}
      pathname="/admin/items/new"
      toast={getToast(sp)}
    >
      <ItemForm
        item={blankItem()}
        options={options}
        selected={selected}
        authorRoles={authorRoles}
        errors={getErrors(sp)}
      />
    </AdminShell>
  );
}
