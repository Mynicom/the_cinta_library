"use client";

import { useId, useState } from "react";

export interface Option {
  id: number;
  name: string;
}

export function Combobox({
  label,
  name,
  options,
  selected,
  type,
  hint,
}: {
  label: string;
  name: string;
  options: Option[];
  selected: number[];
  type?: string;
  hint?: string | null;
}) {
  const uid = useId().replace(/:/g, "");
  const [entries, setEntries] = useState<Option[]>(options);
  const [checked, setChecked] = useState<number[]>(selected.map(Number));
  const [term, setTerm] = useState("");
  const [quick, setQuick] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const lower = term.trim().toLowerCase();
  const visible = entries.filter((e) => !lower || e.name.toLowerCase().includes(lower));

  const toggle = (id: number) => {
    setChecked((prev) => (prev.includes(id) ? prev.filter((v) => v !== id) : [...prev, id]));
  };

  const quickAdd = async () => {
    const value = quick.trim();
    if (!value || !type) return;
    setBusy(true);
    setError("");
    try {
      const res = await fetch(`/api/admin/vocabulary/${type}/quick`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ name: value }),
      });
      if (!res.ok) throw new Error("Request failed");
      const entry = (await res.json()) as Option;
      setEntries((prev) => (prev.some((e) => e.id === entry.id) ? prev : [...prev, entry]));
      setChecked((prev) => (prev.includes(entry.id) ? prev : [...prev, entry.id]));
      setQuick("");
    } catch {
      setError("Could not create the entry. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div data-combobox>
      <label className="field-label" htmlFor={`${uid}-search`}>
        {label}
      </label>
      <input
        id={`${uid}-search`}
        type="search"
        value={term}
        onChange={(e) => setTerm(e.target.value)}
        placeholder="Filter this list…"
        autoComplete="off"
        className="input mb-2 text-sm"
        aria-label={`Search ${label}`}
      />

      <div className="max-h-56 overflow-y-auto border-t border-border" data-combobox-list>
        {visible.length > 0 ? (
          visible.map((entry) => (
            <label
              key={entry.id}
              className="flex min-h-[2.5rem] cursor-pointer items-center gap-3 border-b border-border px-1 py-1.5 text-sm last:border-0 hover:text-burgundy"
            >
              <input
                type="checkbox"
                name={`${name}[]`}
                value={entry.id}
                checked={checked.includes(entry.id)}
                onChange={() => toggle(entry.id)}
                className="checkbox"
              />
              <span className="min-w-0 flex-1 leading-snug text-charcoal">{entry.name}</span>
            </label>
          ))
        ) : (
          <p className="py-3 text-caption text-muted">No entries yet. Add one below.</p>
        )}
      </div>

      {hint ? <p className="field-hint">{hint}</p> : null}

      {type ? (
        <div className="mt-3 flex items-center gap-2" data-quick-add>
          <label className="sr-only" htmlFor={`${uid}-quick`}>
            New {label}
          </label>
          <input
            id={`${uid}-quick`}
            type="text"
            value={quick}
            onChange={(e) => setQuick(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                void quickAdd();
              }
            }}
            placeholder="Add a new term…"
            className="input text-sm"
          />
          <button
            type="button"
            disabled={busy}
            onClick={() => void quickAdd()}
            className="btn btn-secondary btn-small shrink-0"
          >
            Add
          </button>
        </div>
      ) : null}
      {error ? <p className="mt-2 text-caption text-burgundy">{error}</p> : null}
    </div>
  );
}
