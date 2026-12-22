import Link from "next/link";
import { getUi } from "@/lib/locale";
import { getToast } from "@/lib/flash";

export const dynamic = "force-dynamic";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const [{ dict }, sp] = await Promise.all([getUi(), searchParams]);
  const toast = getToast(sp);

  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b border-border bg-ivory">
        <div className="container-site py-5">
          <Link href="/" className="font-display text-lg text-charcoal">
            The <span className="text-burgundy">Cinta</span> Library
          </Link>
        </div>
      </header>

      <main className="flex flex-1 items-center justify-center px-5 py-14">
        <div className="w-full max-w-sm">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-burgundy">
            {dict.auth.eyebrow}
          </p>
          <h1 className="mt-3 font-display text-3xl font-normal leading-tight text-charcoal">
            {dict.auth.title}
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-muted">{dict.auth.lead}</p>

          {toast ? (
            <div className="notice notice-error mt-6" role="alert">
              {toast.message}
            </div>
          ) : null}

          <form method="POST" action="/api/auth/login" className="mt-8 space-y-5">
            <div>
              <label htmlFor="email" className="field-label">
                {dict.auth.email}
              </label>
              <input
                id="email"
                type="email"
                name="email"
                required
                autoFocus
                autoComplete="username"
                className="input"
              />
            </div>
            <div>
              <label htmlFor="password" className="field-label">
                {dict.auth.password}
              </label>
              <input
                id="password"
                type="password"
                name="password"
                required
                autoComplete="current-password"
                className="input"
              />
            </div>
            <label className="flex items-center gap-2.5 text-sm text-muted">
              <input type="checkbox" name="remember" value="1" className="checkbox" />
              {dict.auth.remember}
            </label>
            <button type="submit" className="btn btn-primary w-full">
              {dict.auth.submit}
            </button>
          </form>

          <p className="mt-6 text-caption leading-relaxed text-faint">{dict.auth.dev_note}</p>
        </div>
      </main>
    </div>
  );
}
