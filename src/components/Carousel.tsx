"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Translations } from "@/lib/i18n";
import type { EnrichedItem } from "@/lib/catalogue";
import { ItemCard } from "./Cover";

export function RecentCarousel({ items, dict }: { items: EnrichedItem[]; dict: Translations }) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(false);

  const update = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;
    const max = Math.max(0, track.scrollWidth - track.clientWidth - 1);
    setCanPrev(track.scrollLeft > 1);
    setCanNext(track.scrollLeft < max);
  }, []);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    update();
    track.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      track.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [update, items.length]);

  const scroll = (direction: -1 | 1) => {
    const track = trackRef.current;
    if (!track) return;
    const slide = track.querySelector<HTMLElement>("[data-carousel-slide]");
    const step = slide ? slide.getBoundingClientRect().width + 24 : track.clientWidth;
    track.scrollBy({ left: direction * step, behavior: "smooth" });
  };

  return (
    <section className="container-site pt-14 md:pt-20" data-carousel>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted">
            {dict.home.new_eyebrow}
          </p>
          <h2 className="section-heading mt-2">{dict.home.recent_title}</h2>
        </div>
        <div className="flex items-center gap-4 sm:gap-5">
          <Link href="/catalogue" className="btn-link">
            {dict.common.view_catalogue}
          </Link>
          <div className="flex items-center gap-2" aria-label={dict.home.recent_title}>
            <button
              type="button"
              onClick={() => scroll(-1)}
              disabled={!canPrev}
              aria-label={dict.home.previous}
              className="carousel-btn"
            >
              <svg className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                <path
                  fillRule="evenodd"
                  d="M11.78 5.22a.75.75 0 010 1.06L8.06 10l3.72 3.72a.75.75 0 11-1.06 1.06l-4.25-4.25a.75.75 0 010-1.06l4.25-4.25a.75.75 0 011.06 0z"
                  clipRule="evenodd"
                />
              </svg>
            </button>
            <button
              type="button"
              onClick={() => scroll(1)}
              disabled={!canNext}
              aria-label={dict.home.next}
              className="carousel-btn"
            >
              <svg className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                <path
                  fillRule="evenodd"
                  d="M8.22 5.22a.75.75 0 011.06 0l4.25 4.25a.75.75 0 010 1.06l-4.25 4.25a.75.75 0 01-1.06-1.06L11.94 10 8.22 6.28a.75.75 0 010-1.06z"
                  clipRule="evenodd"
                />
              </svg>
            </button>
          </div>
        </div>
      </div>

      <div className={`carousel-fade-wrap mt-8 ${canNext ? "can-next" : ""} ${canPrev ? "can-prev" : ""}`}>
        <div
          ref={trackRef}
          className="carousel-track flex gap-6 overflow-x-auto scroll-smooth pb-3 pr-2 sm:pr-4"
          data-carousel-track
        >
          {items.length > 0 ? (
            items.map((item) => (
              <div
                key={item.id}
                className="w-[13.5rem] shrink-0 snap-start sm:w-[14.5rem] lg:w-[13.75rem]"
                data-carousel-slide
              >
                <ItemCard item={item} dict={dict} />
              </div>
            ))
          ) : (
            <p className="py-8 text-sm text-muted">{dict.home.empty_recent}</p>
          )}
        </div>
      </div>
    </section>
  );
}
