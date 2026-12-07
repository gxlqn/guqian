import Link from "next/link";
import { revalidatePath } from "next/cache";
import { addNote, listNotes } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function NotesPage() {
  const notes = await listNotes();

  async function create(formData: FormData) {
    "use server";
    const body = String(formData.get("body") ?? "").trim().slice(0, 500);
    if (!body) return;
    await addNote(body);
    revalidatePath("/notes");
  }

  return (
    <main>
      <p className="eyebrow">
        <Link href="/">← 首页</Link>
      </p>
      <h1>数据库跑通了</h1>
      <p className="lead">写进 D1，刷新还在，就是真的存下来了。</p>

      <form action={create} className="stack">
        <input type="text" name="body" placeholder="随便写点什么…" maxLength={500} required />
        <button type="submit">写入 D1</button>
      </form>

      <ul className="notes">
        {notes.map((note) => (
          <li key={note.id}>
            {note.body}
            <time>{new Date(note.created_at).toLocaleString("zh-CN")}</time>
          </li>
        ))}
      </ul>
      {notes.length === 0 && <p className="lead">还没有记录，提交一条试试。</p>}
    </main>
  );
}
