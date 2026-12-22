import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin-guard";
import { mutateStore } from "@/lib/db";
import { VOCABULARY_TYPES } from "@/lib/registry";
import { parseVocabInput } from "@/lib/vocab-input";
import { detachVocabulary, vocabularyUsage } from "@/lib/vocab";
import { boolValue, methodOf, readForm } from "@/lib/form";
import { withFlash } from "@/lib/flash";
import type { NamedTerm, VocabType } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ type: string; entryId: string }> }
) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;
  const { type, entryId } = await params;
  if (!(type in VOCABULARY_TYPES)) {
    return NextResponse.json({ error: "Unknown vocabulary type" }, { status: 404 });
  }
  const vocabType = type as VocabType;
  const id = Number.parseInt(entryId, 10);
  const basePath = `/admin/vocabulary/${type}`;
  const storeKey = VOCABULARY_TYPES[vocabType].storeKey;
  const fd = await readForm(request);
  const method = methodOf(fd);

  if (method === "DELETE") {
    const force = boolValue(fd, "force");
    const usage = vocabularyUsage(auth.store, vocabType, id);
    if (usage > 0 && !force) {
      return NextResponse.redirect(
        new URL(
          withFlash(
            `${basePath}/${id}/edit`,
            "error",
            `This term is in use by ${usage} record(s). Use force delete to remove it and detach related items.`
          ),
          request.url
        ),
        { status: 303 }
      );
    }
    await mutateStore((store) => {
      const rows = store[storeKey] as NamedTerm[];
      const index = rows.findIndex((r) => r.id === id);
      if (index === -1) return;
      if (force) detachVocabulary(store, vocabType, id);
      rows.splice(index, 1);
    });
    return NextResponse.redirect(
      new URL(withFlash(basePath, "success", "Term deleted."), request.url),
      { status: 303 }
    );
  }

  if (method !== "PUT") {
    return NextResponse.json({ error: "Method not allowed" }, { status: 405 });
  }

  const parsed = parseVocabInput(fd, auth.store, vocabType, id);
  const back = `${basePath}/${id}/edit`;
  if (parsed.errors.length > 0) {
    return NextResponse.redirect(
      new URL(withFlash(back, "error", parsed.errors.join(" ")), request.url),
      { status: 303 }
    );
  }

  await mutateStore((store) => {
    const rows = store[storeKey] as NamedTerm[];
    const entry = rows.find((r) => r.id === id);
    if (entry) Object.assign(entry, parsed.fields);
  });

  return NextResponse.redirect(
    new URL(withFlash(back, "success", "Term updated."), request.url),
    { status: 303 }
  );
}
