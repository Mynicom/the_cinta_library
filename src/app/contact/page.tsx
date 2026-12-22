import type { Metadata } from "next";
import Link from "next/link";
import { getUi } from "@/lib/locale";
import { PublicLayout } from "@/components/PublicLayout";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Contact" };

export default async function ContactPage() {
  const { dict } = await getUi();

  return (
    <PublicLayout pathname="/contact">
      <section className="container-site pt-12 md:pt-16">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-burgundy">
          {dict.contact.eyebrow}
        </p>
        <h1 className="page-heading mt-3">{dict.contact.title}</h1>
        <p className="mt-4 max-w-2xl text-body-lg leading-relaxed text-muted">
          {dict.contact.lead}
        </p>
      </section>

      <section className="container-site pt-10 pb-10 md:pt-14 md:pb-16">
        <div className="grid gap-10 md:grid-cols-[minmax(0,1fr)_15rem] md:gap-16">
          <div className="prose-body space-y-6">
            <p>{dict.contact.p1}</p>
            <p>{dict.contact.p2}</p>
            <div className="border-l-[3px] border-burgundy bg-paper/70 px-5 py-4">
              <p className="text-sm leading-relaxed text-muted">{dict.contact.note}</p>
            </div>
            <p>
              <Link href="/catalogue" className="btn-link">
                {dict.common.explore_catalogue}
              </Link>
            </p>
          </div>

          <aside className="space-y-8 rounded-[var(--radius-md)] border border-border bg-paper/50 p-6 text-sm text-muted md:self-start">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">
                {dict.contact.elsewhere}
              </p>
              <ul className="mt-3 space-y-2">
                <li>
                  <a className="hover:text-burgundy" href="https://cint.asia/" target="_blank" rel="noopener">
                    CINTAsia ↗
                  </a>
                </li>
                <li>
                  <a
                    className="hover:text-burgundy"
                    href="https://europeangamelansociety.com/"
                    target="_blank"
                    rel="noopener"
                  >
                    European Gamelan Society ↗
                  </a>
                </li>
              </ul>
            </div>
            <div className="border-t border-border pt-6">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">
                {dict.contact.explore}
              </p>
              <ul className="mt-3 space-y-2">
                <li>
                  <Link className="hover:text-burgundy" href="/browse/authors">
                    {dict.common.browse_authors}
                  </Link>
                </li>
                <li>
                  <Link className="hover:text-burgundy" href="/browse/topics">
                    {dict.common.browse_topics}
                  </Link>
                </li>
                <li>
                  <Link className="hover:text-burgundy" href="/about">
                    {dict.contact.about_link}
                  </Link>
                </li>
              </ul>
            </div>
          </aside>
        </div>
      </section>
    </PublicLayout>
  );
}
