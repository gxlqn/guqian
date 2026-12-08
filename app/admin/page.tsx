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
      <main id="main" className="wrap">
        <p className="eyebrow">admin</p>
        <h1>后台未启用</h1>
        <div className="panel">
          <p className="lead" style={{ marginBottom: 0 }}>
            还没有设置 <code>ADMIN_TOKEN</code>。设置后刷新本页即可登录：
          </p>
          <pre className="code">
            npx cf workers secrets update ADMIN_TOKEN --worker gxlqn-website --type secret_text
          </pre>
        </div>
      </main>
    );
  }

  if (!(await isAdmin())) {
    return (
      <main id="main" className="wrap">
        <p className="eyebrow">admin</p>
        <h1>登录</h1>
        <p className="lead">输入管理口令。</p>

        <form action={login} className="stack">
          {error === "bad-token" && (
            <p className="error" role="alert">
              口令不对，再试一次。
            </p>
          )}
          <div className="field">
            <label htmlFor="token">口令</label>
            <input
              id="token"
              type="password"
              name="token"
              autoComplete="current-password"
              required
              autoFocus
            />
            <span className="hint">就是 Worker secret 里的 ADMIN_TOKEN</span>
          </div>
          <button type="submit">进入后台</button>
        </form>
      </main>
    );
  }

  const posts = await listPosts(100);

  return (
    <main id="main" className="wrap">
      <div className="row">
        <div>
          <p className="eyebrow">admin</p>
          <h1>写一篇</h1>
        </div>
        <form action={logout}>
          <button type="submit" className="ghost">
            退出登录
          </button>
        </form>
      </div>

      <form action={publish} className="stack">
        <div className="field">
          <label htmlFor="title">标题</label>
          <input id="title" type="text" name="title" maxLength={120} required />
        </div>
        <div className="field">
          <label htmlFor="tags">标签</label>
          <input
            id="tags"
            type="text"
            name="tags"
            maxLength={40}
            placeholder="生活随笔，前端图形"
          />
          <span className="hint">逗号分隔，最多 3 个。</span>
        </div>
        <div className="field">
          <label htmlFor="body">正文</label>
          <textarea id="body" name="body" maxLength={20000} required />
          <span className="hint">纯文本，空行分段。</span>
        </div>
        {error === "empty" && (
          <p className="error" role="alert">
            标题和正文都要写。
          </p>
        )}
        <button type="submit">发布</button>
      </form>

      <section className="section">
        <div className="section-head">
          <h2>已发布 {posts.length} 篇</h2>
          <Link className="more" href="/blog">
            看前台 →
          </Link>
        </div>

        {posts.length > 0 ? (
          <ul className="admin-list">
            {posts.map((post) => (
              <li key={post.id}>
                <Link href={`/blog/${encodeURIComponent(post.slug)}`}>{post.title}</Link>
                <form action={remove}>
                  <input type="hidden" name="id" value={post.id} />
                  <button type="submit" className="ghost danger">
                    删除
                  </button>
                </form>
              </li>
            ))}
          </ul>
        ) : (
          <p className="empty">还没有文章，上面写第一篇。</p>
        )}
      </section>
    </main>
  );
}
