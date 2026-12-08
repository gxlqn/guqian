import { env } from "cloudflare:workers";

export type Post = {
  id: number;
  slug: string;
  title: string;
  body: string;
  tags: string;
  created_at: string;
};

let ready: Promise<unknown> | undefined;

// shortcut: 表在首次访问时创建，schema 需要演进时改成真正的 D1 migrations
function ensureTable() {
  ready ??= (async () => {
    await env.DB.prepare(
      `CREATE TABLE IF NOT EXISTS posts (
         id INTEGER PRIMARY KEY AUTOINCREMENT,
         slug TEXT NOT NULL UNIQUE,
         title TEXT NOT NULL,
         body TEXT NOT NULL,
         tags TEXT NOT NULL DEFAULT '',
         created_at TEXT NOT NULL
       )`,
    ).run();
    // 老库没有 tags 列，SQLite 不支持 ADD COLUMN IF NOT EXISTS，重复添加报错即忽略
    try {
      await env.DB.prepare(
        "ALTER TABLE posts ADD COLUMN tags TEXT NOT NULL DEFAULT ''",
      ).run();
    } catch {
      /* 列已存在 */
    }
  })();
  return ready;
}

const COLUMNS = "id, slug, title, body, tags, created_at";

export async function listPosts(limit = 50): Promise<Post[]> {
  await ensureTable();
  const { results } = await env.DB.prepare(
    `SELECT ${COLUMNS} FROM posts ORDER BY id DESC LIMIT ?`,
  )
    .bind(limit)
    .all<Post>();
  return results;
}

export async function getPost(slug: string): Promise<Post | null> {
  await ensureTable();
  return env.DB.prepare(`SELECT ${COLUMNS} FROM posts WHERE slug = ?`)
    .bind(slug)
    .first<Post>();
}

export type PostQuery = { q?: string; tag?: string; page?: number; size?: number };

export async function searchPosts({ q, tag, page = 1, size = 6 }: PostQuery) {
  await ensureTable();

  const where: string[] = [];
  const binds: string[] = [];
  if (q) {
    where.push("(title LIKE ? OR body LIKE ?)");
    binds.push(`%${q}%`, `%${q}%`);
  }
  if (tag) {
    where.push("(',' || tags || ',') LIKE ?");
    binds.push(`%,${tag},%`);
  }
  const clause = where.length ? `WHERE ${where.join(" AND ")}` : "";

  const total =
    (await env.DB.prepare(`SELECT COUNT(*) AS n FROM posts ${clause}`)
      .bind(...binds)
      .first<{ n: number }>())?.n ?? 0;

  const { results } = await env.DB.prepare(
    `SELECT ${COLUMNS} FROM posts ${clause} ORDER BY id DESC LIMIT ? OFFSET ?`,
  )
    .bind(...binds, size, (page - 1) * size)
    .all<Post>();

  return { posts: results, total };
}

export async function listTags(): Promise<string[]> {
  await ensureTable();
  const { results } = await env.DB.prepare("SELECT tags FROM posts").all<{
    tags: string;
  }>();
  const counts = new Map<string, number>();
  for (const row of results) {
    for (const tag of parseTags(row.tags)) {
      counts.set(tag, (counts.get(tag) ?? 0) + 1);
    }
  }
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], "zh"))
    .map(([tag]) => tag);
}

export function parseTags(input: string): string[] {
  return [
    ...new Set(
      input
        .split(/[,，、]/)
        .map((tag) => tag.trim())
        .filter(Boolean),
    ),
  ];
}

export async function getNeighbors(post: Post) {
  await ensureTable();
  const [prev, next] = await Promise.all([
    env.DB.prepare(
      `SELECT ${COLUMNS} FROM posts WHERE id < ? ORDER BY id DESC LIMIT 1`,
    )
      .bind(post.id)
      .first<Post>(),
    env.DB.prepare(
      `SELECT ${COLUMNS} FROM posts WHERE id > ? ORDER BY id ASC LIMIT 1`,
    )
      .bind(post.id)
      .first<Post>(),
  ]);
  return { prev, next };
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

export async function createPost(title: string, body: string, tags = "") {
  await ensureTable();
  const base = toSlug(title);
  let slug = base;
  for (let n = 2; await getPost(slug); n++) slug = `${base}-${n}`;
  await env.DB.prepare(
    "INSERT INTO posts (slug, title, body, tags, created_at) VALUES (?, ?, ?, ?, ?)",
  )
    .bind(slug, title, body, tags, new Date().toISOString())
    .run();
}

export async function deletePost(id: number) {
  await ensureTable();
  await env.DB.prepare("DELETE FROM posts WHERE id = ?").bind(id).run();
}
