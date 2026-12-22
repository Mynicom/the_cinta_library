import { NextRequest, NextResponse } from "next/server";
import { readStore } from "@/lib/db";
import { createSessionToken, SESSION_COOKIE, sessionCookieOptions, verifyPassword } from "@/lib/auth";
import { readForm } from "@/lib/form";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  const contentType = request.headers.get("content-type") || "";
  const body = contentType.includes("application/json")
    ? await request.json().catch(() => ({}))
    : Object.fromEntries((await readForm(request)).entries());

  const email = String(body.email ?? "").trim().toLowerCase();
  const password = String(body.password ?? "");
  const store = await readStore();
  const user = store.users.find((u) => u.email.toLowerCase() === email);

  const fail = () => {
    const url = new URL("/login", request.url);
    url.searchParams.set("error", "These credentials do not match our records.");
    const res = NextResponse.redirect(url, { status: 303 });
    res.cookies.delete(SESSION_COOKIE);
    return res;
  };

  if (!user || !user.is_admin || !verifyPassword(password, user.password)) {
    return fail();
  }

  const url = new URL("/admin", request.url);
  if (body.remember) {
    // Session duration is already 7 days; remember is accepted for parity.
  }
  const res = NextResponse.redirect(url, { status: 303 });
  res.cookies.set(SESSION_COOKIE, createSessionToken(user.id), sessionCookieOptions);
  return res;
}
