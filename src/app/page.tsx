import type { Metadata } from "next";
import Link from "next/link";
import { readStore } from "@/lib/db";
import { getUi } from "@/lib/locale";
import { homeSelections } from "@/lib/catalogue";
import { PublicLayout } from "@/components/PublicLayout";
import { RecentCarousel } from "@/components/Carousel";
import { ItemCard } from "@/components/Cover";
import { SearchForm } from "@/components/SearchForm";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Home" };

export default async function HomePage() {
  const [{ dict }, store] = await Promise.all([getUi(), readStore()]);
  const { recent, selected } = homeSelections(store);

  const browseChips = [
    ["/browse/authors", dict.nav.authors],
    ["/browse/series", dict.nav.series],
    ["/browse/topics", dict.nav.topics],
    ["/browse/geography", dict.nav.geography],
    ["/browse/languages", dict.nav.languages],
    ["/browse/item-types", dict.nav.item_types],
    ["/browse/physical-media", dict.nav.physical_media],
  ];

  return (
    <PublicLayout pathname="/" toast={null}>
      <section className="container-site pt-12 md:pt-16 lg:pt-20">
        <div className="max-w-[52rem]">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-burgundy">
            {dict.home.eyebrow}
          </p>
          <h1 className="mt-4 max-w-[12ch] font-display text-display font-normal leading-[1.08] tracking-[-0.02em] text-charcoal [max-width:18ch] sm:[max-width:20ch] lg:[max-width:22ch]">
            {dict.home.title}
          </h1>
          <p className="mt-6 max-w-2xl text-body-lg leading-[1.8] text-muted">{dict.home.lead}</p>

          <SearchForm
            variant="global"
            action="/catalogue"
            dict={dict}
            inputId="home-search"
            className="mt-8 max-w-2xl"
          />
        </div>
      </section>

      <section className="container-site pt-14 md:pt-18">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted">
          {dict.home.browse_eyebrow}
        </p>
        <h2 className="mt-2 font-display text-2xl font-normal text-charcoal">
          {dict.home.browse_title}
        </h2>
        <nav className="mt-5 flex flex-wrap gap-3" aria-label={dict.home.browse_eyebrow}>
          {browseChips.map(([href, label]) => (
            <Link key={href} className="chip-link" href={href}>
              {label}
            </Link>
          ))}
        </nav>
      </section>

      <RecentCarousel items={recent} dict={dict} />

      {selected.length > 0 ? (
        <section className="container-site pt-14 pb-10 md:pt-20 md:pb-16">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted">
                {dict.home.selected_eyebrow}
              </p>
              <h2 className="section-heading mt-2">{dict.home.selected_title}</h2>
            </div>
            <Link href="/catalogue" className="btn-link">
              {dict.common.view_catalogue}
            </Link>
          </div>
          <div className="mt-8 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
            {selected.map((item) => (
              <ItemCard key={item.id} item={item} dict={dict} />
            ))}
          </div>
        </section>
      ) : null}
    </PublicLayout>
  );
}
