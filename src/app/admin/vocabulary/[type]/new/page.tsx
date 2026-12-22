import { notFound } from "next/navigation";
import { requireAdminPage } from "@/lib/admin-guard";
import { getErrors, getToast } from "@/lib/flash";
import { VOCABULARY_TYPES } from "@/lib/registry";
import type { VocabType } from "@/lib/types";
import { AdminShell } from "@/components/admin/AdminShell";
import { VocabularyForm } from "@/components/admin/VocabularyForm";

export const dynamic = "force-dynamic";

export default async function AdminNewVocabularyPage({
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

  return (
    <AdminShell
      title={`Add ${config.singular}`}
      heading={`Add ${config.singular}`}
      userName={user.name}
      pathname={`/admin/vocabulary/${type}/new`}
      toast={getToast(sp)}
    >
      <VocabularyForm
        type={type as VocabType}
        entry={null}
        areaOptions={store.geographical_areas}
        cityOptions={store.cities}
        errors={getErrors(sp)}
      />
    </AdminShell>
  );
}
