import { redirect } from "next/navigation";
import { NextResponse } from "next/server";
import { readStore } from "./db";
import { currentUser } from "./auth";
import type { Store, User } from "./types";

export async function requireAdminPage(): Promise<{ user: User; store: Store }> {
  const store = await readStore();
  const user = await currentUser(store.users);
  if (!user?.is_admin) redirect("/login");
  return { user, store };
}

export async function requireAdminApi(): Promise<
  { ok: true; user: User; store: Store } | { ok: false; response: NextResponse }
> {
  const store = await readStore();
  const user = await currentUser(store.users);
  if (!user?.is_admin) {
    return { ok: false, response: NextResponse.json({ error: "Unauthorized" }, { status: 401 }) };
  }
  return { ok: true, user, store };
}
