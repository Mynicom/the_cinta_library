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

async function ensureStoreFile(): Promise<void> {
  await mkdir(DATA_DIR, { recursive: true });
  await mkdir(UPLOADS_DIR, { recursive: true });
  let exists = true;
  try {
    await readFile(STORE_PATH);
  } catch {
    exists = false;
  }
  if (!exists) {
    await copyFile(INITIAL_PATH, STORE_PATH);
    const store = JSON.parse(await readFile(STORE_PATH, "utf8")) as Store;
    // The original Laravel seeder stores a bcrypt hash; convert the seeded dev
    // credential to the standalone scrypt hash so the same credentials work here.
    let changed = false;
    for (const user of store.users) {
      if (user.password.startsWith("$2")) {
        user.password = hashPassword("change-me-immediately");
        changed = true;
      }
    }
    if (changed) await writeFile(STORE_PATH, JSON.stringify(store, null, 2), "utf8");
  }
}

export async function readStore(): Promise<Store> {
  await ensureStoreFile();
  return JSON.parse(await readFile(STORE_PATH, "utf8")) as Store;
}

export async function mutateStore<T>(fn: (store: Store) => T | Promise<T>): Promise<T> {
  return serialize(async () => {
    const store = await readStore();
    const result = await fn(store);
    const tmp = `${STORE_PATH}.${process.pid}.tmp`;
    await writeFile(tmp, JSON.stringify(store, null, 2), "utf8");
    await rename(tmp, STORE_PATH);
    return result;
  });
}

export function nextId(store: Store, table: string): number {
  const current = store.next_ids[table] ?? 1;
  store.next_ids[table] = current + 1;
  return current;
}
