export function coverUrl(coverImage: string | null | undefined): string | null {
  if (!coverImage) return null;
  return coverImage.startsWith("/") ? coverImage : `/api/uploads/${coverImage}`;
}

export function itemHref(id: number): string {
  return `/catalogue/${id}`;
}

export function browseHref(type: string, params?: Record<string, string>): string {
  const qs = params ? new URLSearchParams(params).toString() : "";
  return `/browse/${type}${qs ? `?${qs}` : ""}`;
}

export function catalogueHref(
  params: Record<string, string | string[] | boolean | undefined | null> = {}
): string {
  const sp = new URLSearchParams();
  for (const [rawKey, value] of Object.entries(params)) {
    if (value == null || value === "" || value === false) continue;
    const isArrayKey = rawKey.endsWith("[]");
    const key = isArrayKey ? rawKey.slice(0, -2) : rawKey;
    if (Array.isArray(value) || isArrayKey) {
      const values = Array.isArray(value) ? value : [String(value)];
      values.forEach((v) => v !== "" && sp.append(`${key}[]`, String(v)));
    } else {
      sp.set(key, String(value));
    }
  }
  const qs = sp.toString();
  return qs ? `/catalogue?${qs}` : "/catalogue";
}
