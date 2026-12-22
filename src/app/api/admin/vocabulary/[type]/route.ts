import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin-guard";
import { mutateStore, nextId } from "@/lib/db";
import { VOCABULARY_TYPES } from "@/lib/registry";
import { parseVocabInput } from "@/lib/vocab-input";
import { withFlash } from "@/lib/flash";
import { readForm } from "@/lib/form";
import type { NamedTerm, VocabType } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ type: string }> }
) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;
  const { type } = await params;
  if (!(type in VOCABULARY_TYPES)) {
    return NextResponse.json({ error: "Unknown vocabulary type" }, { status: 404 });
  }
  const vocabType = type as VocabType;
  const basePath = `/admin/vocabulary/${type}`;
  const fd = await readForm(request);
  const parsed = parseVocabInput(fd, auth.store, vocabType, null);

  if (parsed.errors.length > 0) {
    return NextResponse.redirect(
      new URL(withFlash(`${basePath}/new`, "error", parsed.errors.join(" ")), request.url),
      { status: 303 }
    );
  }

  const storeKey = VOCABULARY_TYPES[vocabType].storeKey;
  await mutateStore((store) => {
    const rows = store[storeKey] as NamedTerm[];
    rows.push({ id: nextId(store, storeKey), name: parsed.fields.name ?? "", ...parsed.fields });
  });

  return NextResponse.redirect(
    new URL(withFlash(basePath, "success", `${VOCABULARY_TYPES[vocabType].singular} created.`), request.url),
    { status: 303 }
  );
}
