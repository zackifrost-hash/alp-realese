import "server-only";
import { put, get, list, del } from "@vercel/blob";
import { promises as fs } from "fs";
import path from "path";
import crypto from "crypto";
import type { Invitee } from "./types";

/**
 * Storage: one JSON document per invitee in a private Vercel Blob store
 * (inv/<token>.json). Each guest only ever writes their own document, so there
 * are no write conflicts. Without BLOB_READ_WRITE_TOKEN or BLOB_STORE_ID (local dev) it falls
 * back to a folder on disk.
 */

const PREFIX = "inv/";
const useBlob = () => !!(process.env.BLOB_READ_WRITE_TOKEN || process.env.BLOB_STORE_ID);
const LOCAL_DIR = path.join(process.cwd(), ".data");

const TOKEN_RE = /^[A-Za-z0-9_-]{10,40}$/;
export const validToken = (t: string) => TOKEN_RE.test(t);

export function newToken(): string {
  return crypto.randomBytes(9).toString("base64url"); // 12 chars, URL-safe
}

async function readText(pathname: string): Promise<string | null> {
  if (useBlob()) {
    const res = await get(pathname, { access: "private", useCache: false });
    if (!res || !res.stream) return null;
    return await new Response(res.stream).text();
  }
  try {
    return await fs.readFile(path.join(LOCAL_DIR, pathname), "utf8");
  } catch {
    return null;
  }
}

async function writeText(pathname: string, body: string) {
  if (useBlob()) {
    await put(pathname, body, {
      access: "private",
      addRandomSuffix: false,
      allowOverwrite: true,
      contentType: "application/json",
      cacheControlMaxAge: 60,
    });
    return;
  }
  const p = path.join(LOCAL_DIR, pathname);
  await fs.mkdir(path.dirname(p), { recursive: true });
  await fs.writeFile(p, body, "utf8");
}

export async function getInvitee(token: string): Promise<Invitee | null> {
  if (!validToken(token)) return null;
  const txt = await readText(`${PREFIX}${token}.json`);
  if (!txt) return null;
  try {
    return JSON.parse(txt) as Invitee;
  } catch {
    return null;
  }
}

export async function saveInvitee(inv: Invitee) {
  inv.updatedAt = new Date().toISOString();
  await writeText(`${PREFIX}${inv.token}.json`, JSON.stringify(inv));
}

export async function deleteInvitee(token: string) {
  if (!validToken(token)) return;
  if (useBlob()) {
    await del(`${PREFIX}${token}.json`);
    return;
  }
  await fs.rm(path.join(LOCAL_DIR, PREFIX, `${token}.json`), { force: true });
}

async function listPathnames(): Promise<string[]> {
  if (useBlob()) {
    const out: string[] = [];
    let cursor: string | undefined;
    do {
      const res = await list({ prefix: PREFIX, cursor, limit: 1000 });
      out.push(...res.blobs.map((b) => b.pathname));
      cursor = res.hasMore ? res.cursor : undefined;
    } while (cursor);
    return out;
  }
  try {
    const files = await fs.readdir(path.join(LOCAL_DIR, PREFIX));
    return files.filter((f) => f.endsWith(".json")).map((f) => PREFIX + f);
  } catch {
    return [];
  }
}

export async function listInvitees(): Promise<Invitee[]> {
  const paths = await listPathnames();
  const results: Invitee[] = [];
  const queue = [...paths];
  const worker = async () => {
    while (queue.length) {
      const p = queue.shift()!;
      const txt = await readText(p);
      if (txt) {
        try {
          results.push(JSON.parse(txt));
        } catch {}
      }
    }
  };
  await Promise.all(Array.from({ length: 12 }, worker));
  return results.sort((a, b) => a.createdAt.localeCompare(b.createdAt));
}
