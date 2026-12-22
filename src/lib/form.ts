export function str(fd: FormData, key: string): string {
  const value = fd.get(key);
  return typeof value === "string" ? value.trim() : "";
}

export function nullableStr(fd: FormData, key: string): string | null {
  const value = str(fd, key);
  return value === "" ? null : value;
}

export function nullableInt(fd: FormData, key: string): number | null {
  const value = str(fd, key);
  if (value === "") return null;
  const num = Number(value);
  return Number.isInteger(num) ? num : Number.NaN;
}

export function intList(fd: FormData, key: string): number[] {
  const values = [...fd.getAll(`${key}[]`), ...fd.getAll(key)];
  return Array.from(
    new Set(
      values
        .map((v) => Number(String(v)))
        .filter((n) => Number.isInteger(n) && n > 0)
    )
  );
}

export function boolValue(fd: FormData, key: string): boolean {
  const v = fd.get(key);
  return v === "1" || v === "true" || v === "on";
}

export function methodOf(fd: FormData): string {
  return str(fd, "_method").toUpperCase() || "POST";
}

/** Reads form submissions even when Content-Type is absent or non-standard. */
export async function readForm(request: Request): Promise<FormData> {
  const contentType = request.headers.get("content-type") || "";
  if (contentType.includes("multipart/form-data") || contentType.includes("application/x-www-form-urlencoded")) {
    return request.formData();
  }
  const fd = new FormData();
  for (const [key, value] of new URLSearchParams(await request.text())) {
    fd.append(key, value);
  }
  return fd;
}
