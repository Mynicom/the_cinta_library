import Link from "next/link";
import { coverUrl, itemHref } from "@/lib/paths";
import type { Translations } from "@/lib/i18n";

interface CoverProps {
  title: string;
  publicationYear: number | null;
  coverImage?: string | null;
  compact?: boolean;
  className?: string;
  href?: string;
  dict: Translations;
}

export function Cover({
  title,
  publicationYear,
  coverImage,
  compact = false,
  className = "",
  href,
  dict,
}: CoverProps) {
  const url = coverUrl(coverImage);
  const inner = (
    <div className={`cover-frame ${className}`}>
      {url ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={url} alt={title} loading="lazy" decoding="async" className="h-full w-full object-cover" />
      ) : (
        <div className={`cover-placeholder ${compact ? "cover-placeholder-compact" : ""}`}>
          <div className="cover-placeholder-inner">
            {compact ? (
              publicationYear ? (
                <span className="cover-placeholder-note">{publicationYear}</span>
              ) : null
            ) : (
              <>
                <span className="cover-placeholder-title">{title || dict.common.untitled}</span>
                {publicationYear ? (
                  <>
                    <span className="cover-placeholder-rule" aria-hidden="true" />
                    <span className="cover-placeholder-note">{publicationYear}</span>
                  </>
                ) : null}
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );

  if (href) {
    return <Link href={href}>{inner}</Link>;
  }
  return inner;
}

export function ItemCard({
  item,
  dict,
}: {
  item: {
    id: number;
    title: string;
    author_names: string;
    publisher: { name: string } | null;
    publication_year: number | null;
    cover_image: string | null;
  };
  dict: Translations;
}) {
  const author = item.author_names || dict.common.not_recorded;
  const publisher = item.publisher?.name ?? dict.common.not_recorded;
  const year = item.publication_year ?? "n.d.";
  return (
    <Link href={itemHref(item.id)} className="book-card group min-w-0">
      <Cover
        title={item.title}
        publicationYear={item.publication_year}
        coverImage={item.cover_image}
        dict={dict}
      />
      <div className="book-card-body">
        <h3 className="book-card-title" title={item.title}>{item.title}</h3>
        <p className="book-card-author" title={author}>{author}</p>
        <p className="book-card-meta" title={`${publisher} · ${year}`}>
          <span>{publisher}</span>
          <span className="mx-1.5 text-border-strong">·</span>
          <span className="tabular-nums">{year}</span>
        </p>
      </div>
    </Link>
  );
}

export function ItemRow({
  item,
  dict,
}: {
  item: {
    id: number;
    title: string;
    subtitle: string | null;
    author_names: string;
    publisher: { name: string } | null;
    publication_year: number | null;
    physicalMedium: { name: string } | null;
    languageList: { name: string }[];
    itemType: { name: string } | null;
    cover_image: string | null;
  };
  dict: Translations;
}) {
  const author = item.author_names || dict.common.not_recorded;
  const metaParts = [
    item.publisher?.name ?? null,
    item.publication_year ? String(item.publication_year) : null,
    item.physicalMedium?.name ?? null,
    item.languageList.length > 0 ? item.languageList.map((l) => l.name).join(", ") : null,
  ].filter(Boolean) as string[];
  const metaTitle = metaParts.join(" · ");

  return (
    <Link
      href={itemHref(item.id)}
      className="group flex items-start gap-5 border-b border-border py-6 transition-colors duration-150 last:border-0 sm:gap-6"
    >
      <div className="w-24 shrink-0 sm:w-28">
        <Cover
          title={item.title}
          publicationYear={item.publication_year}
          coverImage={item.cover_image}
          compact
          dict={dict}
        />
      </div>
      <div className="min-w-0 flex-1 py-1">
        <p className="text-[0.68rem] font-medium uppercase tracking-[0.16em] text-faint">
          {item.itemType?.name ?? dict.show.breadcrumb}
        </p>
        <h3 className="mt-2 font-display text-xl leading-snug text-charcoal transition-colors duration-150 group-hover:text-burgundy" title={item.title}>
          {item.title}
        </h3>
        {item.subtitle ? (
          <p className="mt-1 text-sm leading-relaxed text-muted" title={item.subtitle}>{item.subtitle}</p>
        ) : null}
        <p className="mt-3 text-sm text-charcoal/85" title={author}>
          {author}
        </p>
        <p className="mt-2 text-sm leading-relaxed text-muted" title={metaTitle || undefined}>
          {item.publisher ? <span>{item.publisher.name}</span> : null}
          {item.publication_year ? (
            <>
              <span className="mx-1.5 text-border-strong">·</span>
              <span className="tabular-nums">{item.publication_year}</span>
            </>
          ) : null}
          {item.physicalMedium ? (
            <>
              <span className="mx-1.5 text-border-strong">·</span>
              <span>{item.physicalMedium.name}</span>
            </>
          ) : null}
          {item.languageList.length > 0 ? (
            <>
              <span className="mx-1.5 text-border-strong">·</span>
              <span>{item.languageList.map((l) => l.name).join(", ")}</span>
            </>
          ) : null}
        </p>
      </div>
    </Link>
  );
}
