import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin-guard";
import { mutateStore } from "@/lib/db";
import { hashPassword } from "@/lib/auth";
import { boolValue, methodOf, readForm, str } from "@/lib/form";
import { withFlash } from "@/lib/flash";

export const dynamic = "force-dynamic";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;
  const { id } = await params;
  const userId = Number.parseInt(id, 10);
  const fd = await readForm(request);
  const method = methodOf(fd);

  if (method === "DELETE") {
    await mutateStore((store) => {
      store.users = store.users.filter((u) => u.id !== userId);
    });
    return NextResponse.redirect(
      new URL(withFlash("/admin/users", "success", "User deleted."), request.url),
      { status: 303 }
    );
  }

  if (method !== "PUT") {
    return NextResponse.json({ error: "Method not allowed" }, { status: 405 });
  }

  const name = str(fd, "name");
  const email = str(fd, "email");
  const password = str(fd, "password");
  const isAdmin = boolValue(fd, "is_admin");
  const errors: string[] = [];
  if (!name) errors.push("The name field is required.");
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.push("A valid email address is required.");
  if (email && auth.store.users.some((u) => u.email.toLowerCase() === email.toLowerCase() && u.id !== userId)) {
    errors.push("The email address has already been taken.");
  }
  if (password && password.length < 8) errors.push("The password must be at least 8 characters.");

  const back = `/admin/users/${userId}/edit`;
  if (errors.length > 0) {
    return NextResponse.redirect(
      new URL(withFlash(back, "error", errors.join(" ")), request.url),
      { status: 303 }
    );
  }

  await mutateStore((store) => {
    const user = store.users.find((u) => u.id === userId);
    if (!user) return;
    user.name = name;
    user.email = email;
    user.is_admin = isAdmin;
    if (password) user.password = hashPassword(password);
  });

  return NextResponse.redirect(
    new URL(withFlash(back, "success", "User updated."), request.url),
    { status: 303 }
  );
}
