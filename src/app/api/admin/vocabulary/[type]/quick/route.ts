import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin-guard";
import { mutateStore, nextId } from "@/lib/db";
import { VOCABULARY_TYPES } from "@/lib/registry";
import type { NamedTerm, VocabType } from "@/lib/types";
import { readForm } from "@/lib/form";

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

  const contentType = request.headers.get("content-type") || "";
  const body = contentType.includes("application/json")
    ? await request.json().catch(() => ({}))
    : Object.fromEntries((await readForm(request)).entries());
  const name = typeof body.name === "string" ? body.name.trim() : "";
  if (!name || name.length > 255) {
    return NextResponse.json({ error: "The name field is required." }, { status: 422 });
  }

  const vocabType = type as VocabType;
  const storeKey = VOCABULARY_TYPES[vocabType].storeKey;

  const entry = await mutateStore((store) => {
    const rows = store[storeKey] as NamedTerm[];
    const existing = rows.find((r) => r.name === name);
    if (existing) return existing;
    const created: NamedTerm = { id: nextId(store, storeKey), name };
    rows.push(created);
    return created;
  });

  return NextResponse.json({ id: entry.id, name: entry.name });
}
