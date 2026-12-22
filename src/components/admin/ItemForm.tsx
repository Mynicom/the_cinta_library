"use client";

import Link from "next/link";
import { useState } from "react";
import type { Item } from "@/lib/types";
import { CONTRIBUTOR_ROLES, AVAILABILITY_STATUSES } from "@/lib/registry";
import { ADMIN_DICT } from "@/lib/admin-i18n";
import { Combobox, type Option } from "./Combobox";
import { Cover } from "@/components/Cover";

export interface ItemFormOptions {
  authors: Option[];
  series: Option[];
  publishers: Option[];
  cities: Option[];
  item_types: Option[];
  physical_media: Option[];
  languages: Option[];
  topics: Option[];
  geographical_areas: Option[];
  keywords: Option[];
}

export interface ItemFormSelection {
  authors: number[];
  series: number[];
  languages: number[];
  topics: number[];
  geographical_areas: number[];
  keywords: number[];
}

export function ItemForm({
  item,
  options,
  selected,
  authorRoles,
  errors = [],
}: {
  item: Item;
  options: ItemFormOptions;
  selected: ItemFormSelection;
  authorRoles: Record<number, string>;
  errors?: string[];
}) {
  const editing = item.id > 0;
  const [authors, setAuthors] = useState<Option[]>(options.authors);
  const [authorTerm, setAuthorTerm] = useState("");
  const [checkedAuthors, setCheckedAuthors] = useState<number[]>(selected.authors.map(Number));
  const [roles, setRoles] = useState<Record<number, string>>(authorRoles);
  const [quickAuthor, setQuickAuthor] = useState("");
  const [quickError, setQuickError] = useState("");
  const [preview, setPreview] = useState<string | null>(null);

  const visibleAuthors = authors.filter(
    (a) => !authorTerm.trim() || a.name.toLowerCase().includes(authorTerm.trim().toLowerCase())
  );

  const toggleAuthor = (id: number) => {
    setCheckedAuthors((prev) => (prev.includes(id) ? prev.filter((v) => v !== id) : [...prev, id]));
  };

  const quickAddAuthor = async () => {
    const name = quickAuthor.trim();
    if (!name) return;
    setQuickError("");
    try {
      const res = await fetch("/api/admin/vocabulary/authors/quick", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ name }),
      });
      if (!res.ok) throw new Error("Request failed");
      const entry = (await res.json()) as Option;
      setAuthors((prev) => (prev.some((a) => a.id === entry.id) ? prev : [...prev, entry]));
      setCheckedAuthors((prev) => (prev.includes(entry.id) ? prev : [...prev, entry.id]));
      setQuickAuthor("");
    } catch {
      setQuickError("Could not create the entry. Please try again.");
    }
  };

  const selectOptions = (entries: Option[], selectedId: number | null | undefined, label = "Not recorded") => (
    <>
      <option value="">{label}</option>
      {entries.map((entry) => (
        <option key={entry.id} value={entry.id} selected={selectedId === entry.id}>
          {entry.name}
        </option>
      ))}
    </>
  );

  return (
    <div className="max-w-4xl">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-border pb-6">
        <div>
          <h2 className="section-heading">{editing ? item.title : "Add a bibliographic record"}</h2>
          <p className="mt-2 text-sm text-muted">
            Fields marked * are required. Work through the sections in order.
          </p>
        </div>
        <Link href="/admin/items" className="text-sm text-muted hover:text-burgundy">
          ← Back to items
        </Link>
      </div>

      {errors.length > 0 ? (
        <div className="notice mt-6" role="alert">
          <p className="font-medium">Please review the following:</p>
          <ul className="mt-2 list-inside list-disc space-y-1">
            {errors.map((error, idx) => (
              <li key={idx}>{error}</li>
            ))}
          </ul>
        </div>
      ) : null}

      <form
        method="POST"
        action={editing ? `/api/admin/items/${item.id}` : "/api/admin/items"}
        encType="multipart/form-data"
        className="mt-10 space-y-12"
      >
        {editing ? <input type="hidden" name="_method" value="PUT" /> : null}

        <section className="border-t border-border pt-8">
          <h3 className="font-display text-xl font-normal text-charcoal">1. Basic information</h3>
          <div className="mt-6 grid gap-5 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label htmlFor="title" className="field-label">
                Title *
              </label>
              <input
                id="title"
                type="text"
                name="title"
                required
                defaultValue={item.title}
                className="input"
              />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="subtitle" className="field-label">
                Subtitle
              </label>
              <input
                id="subtitle"
                type="text"
                name="subtitle"
                defaultValue={item.subtitle ?? ""}
                className="input"
              />
            </div>
          </div>
        </section>

        <section className="border-t border-border pt-8">
          <h3 className="font-display text-xl font-normal text-charcoal">2. Contributors and roles</h3>
          <p className="mt-2 text-sm text-muted">
            Select one or more contributors and assign each a role.
          </p>

          <div className="mt-6">
            <label className="field-label" htmlFor="authors-search">
              Contributors
            </label>
            <input
              id="authors-search"
              type="search"
              value={authorTerm}
              onChange={(e) => setAuthorTerm(e.target.value)}
              placeholder="Filter contributors…"
              autoComplete="off"
              className="input mb-2 text-sm"
            />
            <div className="max-h-72 overflow-y-auto border-t border-border" data-combobox>
              {visibleAuthors.length > 0 ? (
                visibleAuthors.map((author) => (
                  <div
                    key={author.id}
                    className="flex flex-wrap items-center gap-x-3 gap-y-2 border-b border-border px-1 py-2 text-sm last:border-0"
                    data-combobox-option
                  >
                    <label className="flex min-h-[2.25rem] flex-1 cursor-pointer items-center gap-3">
                      <input
                        type="checkbox"
                        name="authors[]"
                        value={author.id}
                        checked={checkedAuthors.includes(author.id)}
                        onChange={() => toggleAuthor(author.id)}
                        className="checkbox"
                      />
                      <span className="text-charcoal">{author.name}</span>
                    </label>
                    <label className="sr-only" htmlFor={`role-${author.id}`}>
                      Role for {author.name}
                    </label>
                    <select
                      id={`role-${author.id}`}
                      name={`author_roles[${author.id}]`}
                      value={roles[author.id] ?? "Author"}
                      onChange={(e) =>
                        setRoles((prev) => ({ ...prev, [author.id]: e.target.value }))
                      }
                      className="select w-auto py-1.5 text-caption"
                    >
                      {CONTRIBUTOR_ROLES.map((role) => (
                        <option key={role} value={role}>
                          {role}
                        </option>
                      ))}
                    </select>
                  </div>
                ))
              ) : (
                <p className="py-3 text-caption text-muted">No contributors yet. Add one below.</p>
              )}
            </div>
            <div className="mt-3 flex items-center gap-2" data-quick-add>
              <label className="sr-only" htmlFor="author-quick">
                New contributor
              </label>
              <input
                id="author-quick"
                type="text"
                value={quickAuthor}
                onChange={(e) => setQuickAuthor(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    void quickAddAuthor();
                  }
                }}
                placeholder="Add a new contributor…"
                className="input text-sm"
              />
              <button
                type="button"
                onClick={() => void quickAddAuthor()}
                className="btn btn-secondary btn-small shrink-0"
              >
                Add
              </button>
            </div>
            {quickError ? <p className="mt-2 text-caption text-burgundy">{quickError}</p> : null}
          </div>

          <div className="mt-8">
            <Combobox
              label="Series"
              name="series"
              type="series"
              options={options.series}
              selected={selected.series}
            />
          </div>
        </section>

        <section className="border-t border-border pt-8">
          <h3 className="font-display text-xl font-normal text-charcoal">3. Publication information</h3>
          <div className="mt-6 grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="publisher_id" className="field-label">
                Publisher
              </label>
              <select id="publisher_id" name="publisher_id" className="select">
                {selectOptions(options.publishers, item.publisher_id)}
              </select>
            </div>
            <div>
              <label htmlFor="publisher_city_id" className="field-label">
                City of publication
              </label>
              <select id="publisher_city_id" name="publisher_city_id" className="select">
                {selectOptions(options.cities, item.publisher_city_id)}
              </select>
            </div>
            <div>
              <label htmlFor="publication_year" className="field-label">
                Publication year
              </label>
              <input
                id="publication_year"
                type="number"
                name="publication_year"
                min="1000"
                max={new Date().getFullYear() + 1}
                defaultValue={item.publication_year ?? ""}
                className="input"
              />
            </div>
          </div>
        </section>

        <section className="border-t border-border pt-8">
          <h3 className="font-display text-xl font-normal text-charcoal">4. Classification</h3>
          <div className="mt-6 grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="item_type_id" className="field-label">
                Item type
              </label>
              <select id="item_type_id" name="item_type_id" className="select">
                {selectOptions(options.item_types, item.item_type_id)}
              </select>
            </div>
            <div>
              <label htmlFor="physical_medium_id" className="field-label">
                Physical medium
              </label>
              <select id="physical_medium_id" name="physical_medium_id" className="select">
                {selectOptions(options.physical_media, item.physical_medium_id)}
              </select>
            </div>
            <div>
              <label htmlFor="shelf_class" className="field-label">
                Shelf class
              </label>
              <input
                id="shelf_class"
                type="text"
                name="shelf_class"
                maxLength={64}
                defaultValue={item.shelf_class ?? ""}
                className="input"
                placeholder="e.g. 399.22"
              />
            </div>
          </div>
        </section>

        <section className="border-t border-border pt-8">
          <h3 className="font-display text-xl font-normal text-charcoal">5. Languages</h3>
          <div className="mt-6">
            <Combobox
              label="Languages of the item"
              name="languages"
              type="languages"
              options={options.languages}
              selected={selected.languages}
            />
          </div>
        </section>

        <section className="border-t border-border pt-8">
          <h3 className="font-display text-xl font-normal text-charcoal">
            6. Topics and geographical areas
          </h3>
          <div className="mt-6 grid gap-8 lg:grid-cols-2">
            <Combobox
              label="Topics"
              name="topics"
              type="topics"
              options={options.topics}
              selected={selected.topics}
            />
            <Combobox
              label="Geographical areas"
              name="geographical_areas"
              type="geographical-areas"
              options={options.geographical_areas}
              selected={selected.geographical_areas}
            />
          </div>
        </section>

        <section className="border-t border-border pt-8">
          <h3 className="font-display text-xl font-normal text-charcoal">7. Keywords</h3>
          <p className="mt-2 text-sm text-muted">
            Free-text terms specific to this record, separate from controlled topics.
          </p>
          <div className="mt-6">
            <Combobox
              label="Keywords"
              name="keywords"
              type="keywords"
              options={options.keywords}
              selected={selected.keywords}
            />
          </div>
        </section>

        <section className="border-t border-border pt-8">
          <h3 className="font-display text-xl font-normal text-charcoal">8. Cover image</h3>
          <div className="mt-6 grid gap-6 sm:grid-cols-[8rem_minmax(0,1fr)]">
            {preview ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={preview} alt="Cover preview" className="cover-frame h-auto w-full object-cover" />
            ) : (
              <Cover title={item.title} publicationYear={item.publication_year} coverImage={item.cover_image} dict={ADMIN_DICT} />
            )}
            <div>
              <label htmlFor="cover_image" className="field-label">
                Upload a cover
              </label>
              <input
                id="cover_image"
                type="file"
                name="cover_image"
                accept="image/jpeg,image/png,image/webp"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  setPreview(file ? URL.createObjectURL(file) : null);
                }}
                className="block w-full text-sm text-muted file:mr-3 file:border file:border-border file:bg-paper file:px-3 file:py-2 file:text-sm file:text-charcoal"
              />
              <p className="field-hint">
                JPG, PNG or WebP, up to 5 MB. Uploading replaces the current cover.
              </p>
              {editing && item.cover_image ? (
                <label className="mt-4 flex items-center gap-2.5 text-sm text-charcoal">
                  <input type="checkbox" name="remove_cover" value="1" className="checkbox" />
                  Remove the current cover
                </label>
              ) : null}
            </div>
          </div>
        </section>

        <section className="border-t border-border pt-8">
          <h3 className="font-display text-xl font-normal text-charcoal">9. Editorial information</h3>
          <div className="mt-6 space-y-5">
            <div>
              <label htmlFor="description" className="field-label">
                Description
              </label>
              <textarea
                id="description"
                name="description"
                rows={5}
                defaultValue={item.description ?? ""}
                className="textarea"
              />
              <p className="field-hint">A short summary of the item for the public catalogue record.</p>
            </div>
            <div>
              <label htmlFor="notes" className="field-label">
                Notes
              </label>
              <textarea
                id="notes"
                name="notes"
                rows={5}
                defaultValue={item.notes ?? ""}
                className="textarea"
              />
              <p className="field-hint">Reviews, comments, related items, or external references.</p>
            </div>
          </div>
        </section>

        <section className="border-t border-border pt-8">
          <h3 className="font-display text-xl font-normal text-charcoal">Record status</h3>
          <div className="mt-6 grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="availability_status" className="field-label">
                Availability status
              </label>
              <select
                id="availability_status"
                name="availability_status"
                defaultValue={item.availability_status}
                className="select"
              >
                {Object.entries(AVAILABILITY_STATUSES).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </div>
            <label className="flex items-start gap-3 pt-8 text-sm text-charcoal">
              <input
                type="checkbox"
                name="is_featured"
                value="1"
                defaultChecked={item.is_featured}
                className="checkbox mt-0.5"
              />
              <span>Feature this item on the homepage</span>
            </label>
          </div>
        </section>

        <div className="flex flex-col gap-4 border-t border-border pt-6 sm:flex-row sm:items-center sm:justify-between">
          <Link href="/admin/items" className="text-sm text-muted hover:text-burgundy">
            Cancel
          </Link>
          <button type="submit" className="btn btn-primary sm:px-8">
            {editing ? "Save changes" : "Create item"}
          </button>
        </div>
      </form>
    </div>
  );
}
