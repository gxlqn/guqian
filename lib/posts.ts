import { env } from "cloudflare:workers";

export type Post = {
  id: number;
  slug: string;
  title: string;
  body: string;
  created_at: string;
};

let ready: Promise<unknown> | undefined;

// shortcut: 表在首次访问时创建，schema 需要演进时改成真正的 D1 migrations
function ensureTable() {
  ready ??= env.DB.prepare(
    `CREATE TABLE IF NOT EXISTS posts (
       id INTEGER PRIMARY KEY AUTOINCREMENT,
       slug TEXT NOT NULL UNIQUE,
       title TEXT NOT NULL,
       body TEXT NOT NULL,
       created_at TEXT NOT NULL
     )`,
  ).run();
  return ready;
}

export async function listPosts(limit = 50): Promise<Post[]> {
  await ensureTable();
  const { results } = await env.DB.prepare(
    "SELECT id, slug, title, body, created_at FROM posts ORDER BY id DESC LIMIT ?",
  )
    .bind(limit)
    .all<Post>();
  return results;
}

export async function getPost(slug: string): Promise<Post | null> {
  await ensureTable();
  return env.DB.prepare(
    "SELECT id, slug, title, body, created_at FROM posts WHERE slug = ?",
  )
    .bind(slug)
    .first<Post>();
}

export function toSlug(input: string) {
  const slug = input
    .trim()
    .toLowerCase()
    .replace(/[^\p{Letter}\p{Number}]+/gu, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
  return slug || `post-${Date.now().toString(36)}`;
}

export async function createPost(title: string, body: string) {
  await ensureTable();
  const base = toSlug(title);
  let slug = base;
  for (let n = 2; await getPost(slug); n++) slug = `${base}-${n}`;
  await env.DB.prepare(
    "INSERT INTO posts (slug, title, body, created_at) VALUES (?, ?, ?, ?)",
  )
    .bind(slug, title, body, new Date().toISOString())
    .run();
}

export async function deletePost(id: number) {
  await ensureTable();
  await env.DB.prepare("DELETE FROM posts WHERE id = ?").bind(id).run();
}
