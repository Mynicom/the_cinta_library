import { NextRequest, NextResponse } from "next/server";
import { isLocale } from "@/lib/i18n";
import { LOCALE_COOKIE } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const locale = request.nextUrl.searchParams.get("locale");
  const target = request.nextUrl.searchParams.get("return") || "/";
  const safeTarget = target.startsWith("/") && !target.startsWith("//") ? target : "/";

  if (!isLocale(locale)) {
    return NextResponse.json({ error: "Unsupported locale" }, { status: 404 });
  }

  const response = NextResponse.redirect(new URL(safeTarget, request.url));
  response.cookies.set(LOCALE_COOKIE, locale, {
    path: "/",
    sameSite: "lax",
    maxAge: 60 * 60 * 24 * 365,
  });
  return response;
}
