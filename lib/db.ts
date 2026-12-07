import { env } from "cloudflare:workers";

export type Note = { id: number; body: string; created_at: string };

let ready: Promise<unknown> | undefined;

// shortcut: 表在第一次查询时创建，schema 开始演进前要换成真正的 D1 migrations
function ensureTable() {
  ready ??= env.DB.prepare(
    "CREATE TABLE IF NOT EXISTS notes (id INTEGER PRIMARY KEY AUTOINCREMENT, body TEXT NOT NULL, created_at TEXT NOT NULL)",
  ).run();
  return ready;
}

export async function listNotes(): Promise<Note[]> {
  await ensureTable();
  const { results } = await env.DB.prepare(
    "SELECT id, body, created_at FROM notes ORDER BY id DESC LIMIT 50",
  ).all<Note>();
  return results;
}

export async function addNote(body: string) {
  await ensureTable();
  await env.DB.prepare("INSERT INTO notes (body, created_at) VALUES (?, ?)")
    .bind(body, new Date().toISOString())
    .run();
}
