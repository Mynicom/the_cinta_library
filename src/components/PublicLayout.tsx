import { getUi } from "@/lib/locale";
import { readStore } from "@/lib/db";
import { currentUser } from "@/lib/auth";
import { Navbar } from "./Navbar";
import { Footer } from "./Footer";

export async function PublicLayout({
  children,
  pathname,
  toast,
}: {
  children: React.ReactNode;
  pathname: string;
  toast?: { type: "success" | "error"; message: string } | null;
}) {
  const [{ dict, locale }, store] = await Promise.all([getUi(), readStore()]);
  const user = await currentUser(store.users);

  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[200] focus:bg-paper focus:px-4 focus:py-2 focus:text-sm"
      >
        {dict.common.skip_to_content}
      </a>

      <Navbar dict={dict} locale={locale} pathname={pathname} isAdmin={Boolean(user?.is_admin)} />

      <main id="main-content" className="min-h-[60vh]">
        {toast ? (
          <div className="container-site pt-6">
            <div className={`notice ${toast.type === "success" ? "notice-success" : "notice-error"}`}>
              {toast.message}
            </div>
          </div>
        ) : null}
        {children}
      </main>

      <Footer dict={dict} locale={locale} />
    </>
  );
}
