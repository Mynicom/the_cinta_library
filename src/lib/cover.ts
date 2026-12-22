import { randomUUID } from "node:crypto";
import { mkdir, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { UPLOADS_DIR } from "./db";

const EXT_BY_MIME: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

function isReadOnlyFsError(error: unknown): boolean {
  const code = (error as NodeJS.ErrnoException | undefined)?.code;
  return code === "EROFS" || code === "EACCES" || code === "EPERM";
}

export async function saveCover(file: FormDataEntryValue | null): Promise<string | null> {
  if (!(file instanceof File) || file.size === 0) return null;
  const ext = EXT_BY_MIME[file.type];
  if (!ext || file.size > 5120 * 1024) return null;
  const filename = `cover-${randomUUID()}.${ext}`;
  const bytes = Buffer.from(await file.arrayBuffer());
  try {
    await mkdir(UPLOADS_DIR, { recursive: true });
    await writeFile(path.join(UPLOADS_DIR, filename), bytes);
  } catch (error) {
    if (isReadOnlyFsError(error)) {
      throw new Error(
        "Upload storage is read-only in this deployment. Configure persistent blob/object storage for covers (see README)."
      );
    }
    throw error;
  }
  return `/api/uploads/${filename}`;
}

export async function deleteCover(coverImage: string | null | undefined): Promise<void> {
  if (!coverImage) return;
  const filename = coverImage.split("/").pop();
  if (!filename || !/^cover-[a-zA-Z0-9._-]+$/.test(filename)) return;
  try {
    await unlink(path.join(UPLOADS_DIR, filename));
  } catch {
    // ignore missing/unwritable file
  }
}
