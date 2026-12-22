import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin-guard";
import { mutateStore, nextId } from "@/lib/db";
import { parseItemInput } from "@/lib/item-input";
import { deleteCover, saveCover } from "@/lib/cover";
import { withFlash } from "@/lib/flash";
import { readForm } from "@/lib/form";
import type { Item } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const fd = await readForm(request);
  const input = parseItemInput(fd, auth.store);
  if (input.errors.length > 0) {
    return NextResponse.redirect(
      new URL(withFlash("/admin/items/new", "error", input.errors.join(" ")), request.url),
      { status: 303 }
    );
  }

  const created = await mutateStore((store) => {
    const id = nextId(store, "items");
    const now = new Date().toISOString();
    const item: Item = {
      id,
      ...input.data,
      cover_image: null,
      created_at: now,
      updated_at: now,
    };
    store.items.push(item);
    return item;
  });

  const url = new URL(withFlash(`/admin/items/${created.id}/edit`, "success", "Item created."), request.url);
  if (input.coverFile) {
    const cover = await saveCover(input.coverFile);
    if (cover) {
      await mutateStore((store) => {
        const item = store.items.find((i) => i.id === created.id);
        if (item) item.cover_image = cover;
      });
    }
  }

  return NextResponse.redirect(url, { status: 303 });
}
