export function getToast(
  params: Record<string, string | string[] | undefined>
): { type: "success" | "error"; message: string } | null {
  const success = typeof params.success === "string" ? params.success : "";
  const error = typeof params.error === "string" ? params.error : "";
  if (success) return { type: "success", message: success };
  if (error) return { type: "error", message: error };
  return null;
}

export function getErrors(
  params: Record<string, string | string[] | undefined>
): string[] {
  const values = [params.errors, params.error].flat().filter(
    (v): v is string => typeof v === "string" && v.length > 0
  );
  return values;
}

export function withFlash(
  path: string,
  type: "success" | "error",
  message: string
): string {
  const sep = path.includes("?") ? "&" : "?";
  return `${path}${sep}${type}=${encodeURIComponent(message)}`;
}
