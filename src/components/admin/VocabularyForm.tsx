import Link from "next/link";
import type { NamedTerm, VocabType } from "@/lib/types";
import { VOCABULARY_TYPES } from "@/lib/registry";
import { DeleteForm } from "./DeleteForm";

export function VocabularyForm({
  type,
  entry,
  areaOptions,
  cityOptions,
  errors = [],
}: {
  type: VocabType;
  entry: NamedTerm | null;
  areaOptions: NamedTerm[];
  cityOptions: NamedTerm[];
  errors?: string[];
}) {
  const config = VOCABULARY_TYPES[type];
  const editing = entry !== null;
  const basePath = `/admin/vocabulary/${type}`;
  const action = editing ? `/api/admin/vocabulary/${type}/${entry.id}` : `/api/admin/vocabulary/${type}`;
  const fields = config.fields;

  return (
    <div className="max-w-xl">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-border pb-6">
        <div>
          <h2 className="section-heading">
            {editing ? entry.name : `New ${config.singular.toLowerCase()}`}
          </h2>
          <p className="mt-2 text-sm text-muted">{config.label}</p>
        </div>
        <Link href={basePath} className="text-sm text-muted hover:text-burgundy">
          ← Back to list
        </Link>
      </div>

      {errors.length > 0 ? (
        <div className="notice mt-6" role="alert">
          <ul className="list-inside list-disc space-y-1">
            {errors.map((err, idx) => (
              <li key={idx}>{err}</li>
            ))}
          </ul>
        </div>
      ) : null}

      <form method="POST" action={action} className="mt-10 space-y-5">
        {editing ? <input type="hidden" name="_method" value="PUT" /> : null}

        <div>
          <label htmlFor="name" className="field-label">
            Name *
          </label>
          <input
            id="name"
            type="text"
            name="name"
            required
            maxLength={255}
            defaultValue={entry?.name ?? ""}
            className="input"
          />
        </div>

        {fields.includes("parent_id") ? (
          <div>
            <label htmlFor="parent_id" className="field-label">
              Parent geographical area
            </label>
            <select id="parent_id" name="parent_id" className="select" defaultValue={entry?.parent_id ?? ""}>
              <option value="">None (top level)</option>
              {areaOptions
                .filter((a) => a.id !== entry?.id)
                .map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name}
                  </option>
                ))}
            </select>
            <p className="field-hint">Optional. Used for the future geographical hierarchy.</p>
          </div>
        ) : null}

        {fields.includes("city_id") ? (
          <div>
            <label htmlFor="city_id" className="field-label">
              City
            </label>
            <select id="city_id" name="city_id" className="select" defaultValue={entry?.city_id ?? ""}>
              <option value="">No city linked</option>
              {cityOptions.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
        ) : null}

        {fields.includes("country") ? (
          <div>
            <label htmlFor="country" className="field-label">
              Country
            </label>
            <input
              id="country"
              type="text"
              name="country"
              defaultValue={entry?.country ?? ""}
              className="input"
            />
          </div>
        ) : null}

        {fields.includes("latitude") || fields.includes("longitude") ? (
          <div className="grid gap-5 sm:grid-cols-2">
            {fields.includes("latitude") ? (
              <div>
                <label htmlFor="latitude" className="field-label">
                  Latitude
                </label>
                <input
                  id="latitude"
                  type="number"
                  step="any"
                  name="latitude"
                  defaultValue={entry?.latitude ?? ""}
                  className="input"
                />
              </div>
            ) : null}
            {fields.includes("longitude") ? (
              <div>
                <label htmlFor="longitude" className="field-label">
                  Longitude
                </label>
                <input
                  id="longitude"
                  type="number"
                  step="any"
                  name="longitude"
                  defaultValue={entry?.longitude ?? ""}
                  className="input"
                />
              </div>
            ) : null}
          </div>
        ) : null}

        <div className="flex items-center justify-between border-t border-border pt-6">
          <Link href={basePath} className="text-sm text-muted hover:text-burgundy">
            Cancel
          </Link>
          <button type="submit" className="btn btn-primary px-8">
            {editing ? "Save changes" : "Create"}
          </button>
        </div>
      </form>

      {editing ? (
        <div className="mt-10 border-t border-border pt-6">
          <DeleteForm
            action={`/api/admin/vocabulary/${type}/${entry.id}`}
            confirm={`Delete “${entry.name}”?`}
            label="Delete this term"
            className="flex flex-wrap items-center justify-between gap-3"
            extra={
              <label className="flex items-center gap-2.5 text-sm text-muted">
                <input type="checkbox" name="force" value="1" className="checkbox" />
                Force delete (detaches related items)
              </label>
            }
          />
        </div>
      ) : null}
    </div>
  );
}
