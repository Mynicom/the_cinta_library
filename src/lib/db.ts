import { copyFile, mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import type { Store } from "./types";
import { hashPassword } from "./auth";

export const DATA_DIR = path.join(process.cwd(), "data");
export const STORE_PATH = path.join(DATA_DIR, "store.json");
export const INITIAL_PATH = path.join(DATA_DIR, "initial.json");
export const UPLOADS_DIR = path.join(DATA_DIR, "uploads");

let writeQueue: Promise<unknown> = Promise.resolve();

function serialize<T>(task: () => Promise<T>): Promise<T> {
  const next = writeQueue.then(task, task);
  writeQueue = next.catch(() => undefined);
  return next;
}

function isReadOnlyFsError(error: unknown): boolean {
  const code = (error as NodeJS.ErrnoException | undefined)?.code;
  return code === "EROFS" || code === "EACCES" || code === "EPERM";
}

async function tryMkdir(dir: string): Promise<void> {
  try {
    await mkdir(dir, { recursive: true });
  } catch (error) {
    // Existing/read-only dirs are fine on serverless deployments (e.g. Vercel).
    if (!isReadOnlyFsError(error)) throw error;
  }
}

async function readJsonFile<T>(filePath: string): Promise<T | null> {
  try {
    return JSON.parse(await readFile(filePath, "utf8")) as T;
  } catch (error) {
    const code = (error as NodeJS.ErrnoException | undefined)?.code;
    if (code === "ENOENT") return null;
    throw error;
  }
}

async function ensureStoreFile(): Promise<Store> {
  await tryMkdir(DATA_DIR);
  await tryMkdir(UPLOADS_DIR);

  const existing = await readJsonFile<Store>(STORE_PATH);
  if (existing) {
    // Migrate seeded bcrypt hashes to scrypt when possible (best effort).
    let changed = false;
    for (const user of existing.users) {
      if (user.password.startsWith("$2")) {
        user.password = hashPassword("change-me-immediately");
        changed = true;
      }
    }
    if (changed) {
      try {
        await writeFile(STORE_PATH, JSON.stringify(existing, null, 2), "utf8");
      } catch (error) {
        if (!isReadOnlyFsError(error)) throw error;
        // Keep migrated store in-memory for this invocation.
      }
    }
    return existing;
  }

  const initial = await readJsonFile<Store>(INITIAL_PATH);
  if (!initial) {
    throw new Error(`Store not found. Expected ${STORE_PATH} or ${INITIAL_PATH}.`);
  }

  let changed = false;
  for (const user of initial.users) {
    if (user.password.startsWith("$2")) {
      user.password = hashPassword("change-me-immediately");
      changed = true;
    }
  }

  // Best-effort persist for local dev; on read-only FS serve the initial data.
  try {
    await copyFile(INITIAL_PATH, STORE_PATH);
    if (changed) {
      await writeFile(STORE_PATH, JSON.stringify(initial, null, 2), "utf8");
    }
  } catch (error) {
    if (!isReadOnlyFsError(error)) throw error;
  }

  return initial;
}

export async function readStore(): Promise<Store> {
  return ensureStoreFile();
}

export async function mutateStore<T>(fn: (store: Store) => T | Promise<T>): Promise<T> {
  return serialize(async () => {
    const store = await readStore();
    const result = await fn(store);
    const tmp = `${STORE_PATH}.${process.pid}.tmp`;
    try {
      await writeFile(tmp, JSON.stringify(store, null, 2), "utf8");
      await rename(tmp, STORE_PATH);
    } catch (error) {
      if (isReadOnlyFsError(error)) {
        throw new Error(
          "Storage is read-only in this deployment. Configure persistent storage for admin mutations (see README)."
        );
      }
      throw error;
    }
    return result;
  });
}

export function nextId(store: Store, table: string): number {
  const current = store.next_ids[table] ?? 1;
  store.next_ids[table] = current + 1;
  return current;
}
