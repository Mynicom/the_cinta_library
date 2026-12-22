import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getUi } from "@/lib/locale";
import { readStore } from "@/lib/db";
import { findItem, relatedItems } from "@/lib/catalogue";
import { catalogueHref } from "@/lib/paths";
import { PublicLayout } from "@/components/PublicLayout";
import { Cover } from "@/components/Cover";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const store = await readStore();
  const item = store.items.find((i) => i.id === Number.parseInt(id, 10));
  return { title: item?.title ?? "Catalogue" };
}

const Pill = ({ href, name }: { href: string; name: string }) => (
  <Link
    href={href}
    className="inline-flex min-h-[36px] items-center rounded-full border border-border bg-paper px-3 py-1.5 text-sm text-charcoal transition-colors duration-150 hover:border-burgundy hover:bg-burgundy-soft hover:text-burgundy"
  >
    {name}
  </Link>
);

export default async function CatalogueShowPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const numericId = Number.parseInt(id, 10);
  if (!Number.isInteger(numericId) || numericId <= 0) notFound();

  const [{ dict }, store] = await Promise.all([getUi(), readStore()]);
  const item = findItem(store, numericId);
  if (!item) notFound();

  const related = relatedItems(store, item);

  const meta = [
    [dict.show.meta.publisher, item.publisher?.name],
    [dict.show.meta.year, item.publication_year],
    [dict.show.meta.place, item.resolvedCity?.name],
    [dict.show.meta.shelf, item.shelf_class],
    [dict.show.meta.type, item.itemType?.name],
    [dict.show.meta.medium, item.physicalMedium?.name],
  ];

  return (
    <PublicLayout pathname="/catalogue">
      <article className="container-site pt-10 md:pt-14">
        <p className="text-sm text-muted">
          <Link href="/catalogue" className="hover:underline">
            {dict.show.breadcrumb}
          </Link>
          <span className="mx-2 text-border-strong">/</span>
          <span className="text-charcoal">{item.title}</span>
        </p>

        <div className="mt-8 grid gap-10 lg:grid-cols-[16rem_minmax(0,1fr)] lg:gap-14 xl:grid-cols-[17rem_minmax(0,1fr)]">
          <div className="max-w-[16rem]">
            <Cover
              title={item.title}
              publicationYear={item.publication_year}
              coverImage={item.cover_image}
              className="shadow-[0_10px_28px_rgba(45,31,26,0.10)]"
              dict={dict}
            />
          </div>

          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-burgundy">
              {item.itemType?.name ?? dict.show.breadcrumb}
            </p>
            <h1 className="mt-3 font-display text-display font-normal leading-[1.12] text-charcoal">
              {item.title}
            </h1>
            {item.subtitle ? (
              <p className="mt-4 max-w-3xl text-lg leading-relaxed text-muted">{item.subtitle}</p>
            ) : null}

            <div className="mt-6 space-y-2 text-base">
              <p className="text-charcoal">
                {item.authors.length > 0 ? (
                  item.authors.map((author, idx) => {
                    const name = store.authors.find((a) => a.id === author.id)?.name ?? "";
                    return (
                      <span key={author.id}>
                        <Link href={catalogueHref({ "authors[]": String(author.id) })} className="hover:underline">
                          {name}
                        </Link>
                        {idx < item.authors.length - 1 ? <span className="text-muted">; </span> : null}
                      </span>
                    );
                  })
                ) : (
                  <span className="text-muted">{dict.common.not_recorded}</span>
                )}
              </p>
              {item.publisher ? (
                <p className="text-muted">
                  {item.publisher.name}
                  {item.publication_year ? (
                    <>
                      <span className="mx-1.5 text-border-strong">·</span>
                      <span className="tabular-nums">{item.publication_year}</span>
                    </>
                  ) : null}
                </p>
              ) : item.publication_year ? (
                <p className="tabular-nums text-muted">{item.publication_year}</p>
              ) : null}
            </div>

            <dl className="mt-8 grid gap-x-8 gap-y-5 border-t border-border pt-7 sm:grid-cols-2">
              {meta.map(([label, value]) => (
                <div key={label}>
                  <dt className="meta-label">{label}</dt>
                  <dd className="meta-value tabular-nums">{value || dict.common.not_recorded}</dd>
                </div>
              ))}
              <div>
                <dt className="meta-label">{dict.show.meta.language}</dt>
                <dd className="meta-value">
                  {item.languageList.length > 0 ? (
                    item.languageList.map((language, idx) => (
                      <span key={language.id}>
                        <Link
                          className="underline-offset-4 hover:underline"
                          href={catalogueHref({ "languages[]": String(language.id) })}
                        >
                          {language.name}
                        </Link>
                        {idx < item.languageList.length - 1 ? ", " : null}
                      </span>
                    ))
                  ) : (
                    dict.common.not_recorded
                  )}
                </dd>
              </div>
              <div>
                <dt className="meta-label">{dict.show.meta.series}</dt>
                <dd className="meta-value">
                  {item.seriesList.length > 0 ? (
                    item.seriesList.map((series, idx) => (
                      <span key={series.id}>
                        <Link
                          className="underline-offset-4 hover:underline"
                          href={catalogueHref({ "series[]": String(series.id) })}
                        >
                          {series.name}
                        </Link>
                        {idx < item.seriesList.length - 1 ? ", " : null}
                      </span>
                    ))
                  ) : (
                    dict.common.not_recorded
                  )}
                </dd>
              </div>
            </dl>

            {item.topicList.length > 0 || item.geoList.length > 0 || item.keywordList.length > 0 ? (
              <div className="mt-8 space-y-5 border-t border-border pt-7">
                {item.topicList.length > 0 ? (
                  <div>
                    <p className="meta-label">{dict.show.topics}</p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {item.topicList.map((topic) => (
                        <Pill
                          key={topic.id}
                          name={topic.name}
                          href={catalogueHref({ "topics[]": String(topic.id) })}
                        />
                      ))}
                    </div>
                  </div>
                ) : null}
                {item.geoList.length > 0 ? (
                  <div>
                    <p className="meta-label">{dict.show.geo}</p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {item.geoList.map((area) => (
                        <Pill
                          key={area.id}
                          name={area.name}
                          href={catalogueHref({ "geo[]": String(area.id) })}
                        />
                      ))}
                    </div>
                  </div>
                ) : null}
                {item.keywordList.length > 0 ? (
                  <div>
                    <p className="meta-label">{dict.show.keywords}</p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {item.keywordList.map((keyword) => (
                        <Pill
                          key={keyword.id}
                          name={keyword.name}
                          href={catalogueHref({ "keywords[]": String(keyword.id) })}
                        />
                      ))}
                    </div>
                  </div>
                ) : null}
              </div>
            ) : null}
          </div>
        </div>

        {item.description || item.notes ? (
          <div
            className={`mt-14 grid gap-10 border-t border-border pt-8 ${
              item.description && item.notes ? "md:grid-cols-2 md:gap-16" : ""
            }`}
          >
            {item.description ? (
              <section className="prose-body">
                <h2 className="section-heading">{dict.show.description}</h2>
                <div className="mt-5 whitespace-pre-line leading-[1.75]">{item.description.trim()}</div>
              </section>
            ) : null}
            {item.notes ? (
              <section className="prose-body">
                <h2 className="section-heading">{dict.show.notes}</h2>
                <div className="mt-5 rounded-[var(--radius-md)] border border-border bg-paper/70 p-5 sm:p-6">
                  <div className="whitespace-pre-line text-sm leading-[1.8] text-muted">
                    {item.notes.trim()}
                  </div>
                </div>
              </section>
            ) : null}
          </div>
        ) : null}
      </article>

      {related.length > 0 ? (
        <section className="container-site pt-10 pb-10 md:pt-14 md:pb-16">
          <div className="flex flex-wrap items-baseline justify-between gap-4 border-t border-border pt-8">
            <h2 className="section-heading">{dict.show.related}</h2>
            <Link href="/catalogue" className="btn-link">
              {dict.common.all_records}
            </Link>
          </div>
          <div className="mt-2 divide-y divide-border">
            {related.map((relatedItem) => (
              <Link
                key={relatedItem.id}
                href={`/catalogue/${relatedItem.id}`}
                className="group flex min-h-[44px] flex-col gap-1 py-4 transition-colors duration-150 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4"
              >
                <div className="min-w-0">
                  <span className="font-display text-lg leading-snug text-charcoal transition-colors duration-150 group-hover:text-burgundy">
                    {relatedItem.title}
                  </span>
                  <span className="mt-1 block text-sm text-muted sm:mt-0 sm:ml-3 sm:inline">
                    {relatedItem.author_names || dict.common.not_recorded}
                  </span>
                </div>
                <p className="shrink-0 text-sm text-faint">
                  <span className="tabular-nums">{relatedItem.publication_year ?? "n.d."}</span>
                  {relatedItem.itemType?.name ? (
                    <>
                      <span className="mx-1.5 text-border-strong">·</span>
                      <span>{relatedItem.itemType.name}</span>
                    </>
                  ) : null}
                </p>
              </Link>
            ))}
          </div>
        </section>
      ) : null}
    </PublicLayout>
  );
}
