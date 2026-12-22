import type { Metadata } from "next";
import Link from "next/link";
import { getUi } from "@/lib/locale";
import { PublicLayout } from "@/components/PublicLayout";
import { PageHeader } from "@/components/PageHeader";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "About" };

export default async function AboutPage() {
  const { dict } = await getUi();

  const exploreCards = [
    {
      href: "/catalogue",
      title: dict.common.explore_catalogue,
      description: dict.footer.tagline,
    },
    {
      href: "/browse/authors",
      title: dict.common.browse_authors,
      description: dict.browse.authors.description,
    },
    {
      href: "/browse/topics",
      title: dict.common.browse_topics,
      description: dict.browse.topics.description,
    },
  ];

  return (
    <PublicLayout pathname="/about">
      <section className="container-site pt-10 pb-14 md:pt-14 md:pb-20">
        <div className="max-w-3xl">
          <PageHeader
            eyebrow={dict.about.eyebrow}
            title={dict.about.title}
            subtitle={<p className="max-w-2xl text-[16px] leading-[1.75] text-muted">{dict.about.lead}</p>}
          />

          <div className="mt-10 space-y-5 text-[16px] leading-[1.75] text-charcoal">
            <p>{dict.about.p1}</p>
            <p>{dict.about.p2}</p>
            <p>{dict.about.p3}</p>
            <div className="border-l-4 border-burgundy bg-paper-muted p-5 text-charcoal">
              <p className="text-[16px] leading-[1.75]">{dict.about.note}</p>
            </div>
          </div>
        </div>

        <div className="mt-12 border-t border-border pt-8">
          <p className="text-xs font-medium uppercase tracking-widest text-muted">
            {dict.about.explore}
          </p>
          <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-3">
            {exploreCards.map((card) => (
              <Link
                key={card.href}
                href={card.href}
                className="group rounded-lg border border-border bg-white p-5 transition-colors hover:bg-paper-muted"
              >
                <span className="block font-display text-lg leading-snug text-charcoal transition-colors group-hover:text-burgundy">
                  {card.title}
                </span>
                <span className="mt-2 block text-sm leading-relaxed text-muted">
                  {card.description}
                </span>
                <span className="mt-4 inline-flex text-sm font-medium text-burgundy" aria-hidden="true">
                  →
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
