import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin-guard";
import { mutateStore } from "@/lib/db";
import { parseItemInput } from "@/lib/item-input";
import { deleteCover, saveCover } from "@/lib/cover";
import { methodOf, readForm } from "@/lib/form";
import { withFlash } from "@/lib/flash";

export const dynamic = "force-dynamic";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const { id } = await params;
  const itemId = Number.parseInt(id, 10);
  const fd = await readForm(request);
  const method = methodOf(fd);

  if (method === "DELETE") {
    const removed = await mutateStore((store) => {
      const index = store.items.findIndex((i) => i.id === itemId);
      if (index === -1) return null;
      const [removed] = store.items.splice(index, 1);
      return removed.cover_image;
    });
    if (removed) await deleteCover(removed);
    return NextResponse.redirect(
      new URL(withFlash("/admin/items", "success", "Item deleted."), request.url),
      { status: 303 }
    );
  }

  if (method !== "PUT") {
    return NextResponse.json({ error: "Method not allowed" }, { status: 405 });
  }

  const input = parseItemInput(fd, auth.store);
  const back = `/admin/items/${itemId}/edit`;
  if (input.errors.length > 0) {
    return NextResponse.redirect(
      new URL(withFlash(back, "error", input.errors.join(" ")), request.url),
      { status: 303 }
    );
  }

  const oldCover = await mutateStore((store) => {
    const item = store.items.find((i) => i.id === itemId);
    if (!item) return undefined;
    const previous = item.cover_image;
    Object.assign(item, input.data, { updated_at: new Date().toISOString() });
    if (input.removeCover) item.cover_image = null;
    return previous;
  });

  if (oldCover === undefined) {
    return NextResponse.redirect(new URL("/admin/items", request.url), { status: 303 });
  }

  if (input.coverFile) {
    const cover = await saveCover(input.coverFile);
    if (cover) {
      await mutateStore((store) => {
        const item = store.items.find((i) => i.id === itemId);
        if (item) item.cover_image = cover;
      });
      if (oldCover) await deleteCover(oldCover);
    }
  } else if (input.removeCover && oldCover) {
    await deleteCover(oldCover);
  }

  return NextResponse.redirect(
    new URL(withFlash(back, "success", "Item updated."), request.url),
    { status: 303 }
  );
}
