import { notFound } from "next/navigation";
import { requireAdminPage } from "@/lib/admin-guard";
import { getErrors, getToast } from "@/lib/flash";
import { VOCABULARY_TYPES } from "@/lib/registry";
import type { NamedTerm, Store, VocabType } from "@/lib/types";
import { AdminShell } from "@/components/admin/AdminShell";
import { VocabularyForm } from "@/components/admin/VocabularyForm";

export const dynamic = "force-dynamic";

export default async function AdminEditVocabularyPage({
  params,
  searchParams,
}: {
  params: Promise<{ type: string; entryId: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const [{ user, store }, { type, entryId }, sp] = await Promise.all([
    requireAdminPage(),
    params,
    searchParams,
  ]);
  if (!(type in VOCABULARY_TYPES)) notFound();
  const config = VOCABULARY_TYPES[type as VocabType];
  const entry = (store[config.storeKey] as NamedTerm[]).find(
    (e) => e.id === Number.parseInt(entryId, 10)
  );
  if (!entry) notFound();
  const errors = getErrors(sp);

  return (
    <AdminShell
      title={`Edit ${config.singular}`}
      heading={`Edit ${config.singular}`}
      userName={user.name}
      pathname={`/admin/vocabulary/${type}/${entry.id}/edit`}
      toast={getToast(sp)}
    >
      <VocabularyForm
        key={`${type}-${entry.id}`}
        type={type as VocabType}
        entry={entry}
        areaOptions={store.geographical_areas}
        cityOptions={store.cities as Store["cities"]}
        errors={errors}
      />
    </AdminShell>
  );
}
