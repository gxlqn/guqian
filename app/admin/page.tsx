import Link from "next/link";
import { adminConfigured, isAdmin } from "@/lib/auth";
import { listPosts } from "@/lib/posts";
import { login, logout, publish, remove } from "./actions";

export const dynamic = "force-dynamic";

export const metadata = { title: "后台" };

export default async function AdminPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;

  if (!adminConfigured()) {
    return (
      <main>
        <h1>后台未启用</h1>
        <p className="lead">
          还没有设置 <code>ADMIN_TOKEN</code>。设置后刷新本页即可登录：
        </p>
        <pre className="code">npx cf workers secrets update ADMIN_TOKEN</pre>
      </main>
    );
  }

  if (!(await isAdmin())) {
    return (
      <main>
        <h1>登录</h1>
        <p className="lead">输入管理口令。</p>
        {error === "bad-token" && <p className="error">口令不对。</p>}
        <form action={login} className="stack">
          <input type="password" name="token" placeholder="ADMIN_TOKEN" required autoFocus />
          <button type="submit">进入后台</button>
        </form>
      </main>
    );
  }

  const posts = await listPosts(100);

  return (
    <main>
      <div className="row">
        <h1>后台</h1>
        <form action={logout}>
          <button type="submit" className="ghost">退出</button>
        </form>
      </div>

      <form action={publish} className="stack">
        <input type="text" name="title" placeholder="标题" maxLength={120} required />
        <textarea name="body" placeholder="正文，空行分段" rows={10} maxLength={20000} required />
        {error === "empty" && <p className="error">标题和正文都要写。</p>}
        <button type="submit">发布</button>
      </form>

      <ul className="posts">
        {posts.map((post) => (
          <li key={post.id}>
            <Link href={`/blog/${encodeURIComponent(post.slug)}`}>{post.title}</Link>
            <form action={remove}>
              <input type="hidden" name="id" value={post.id} />
              <button type="submit" className="ghost">删除</button>
            </form>
          </li>
        ))}
      </ul>
      {posts.length === 0 && <p className="lead">还没有文章。</p>}
    </main>
  );
}
