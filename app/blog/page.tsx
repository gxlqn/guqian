import Link from "next/link";
import { listTags, parseTags, searchPosts } from "@/lib/posts";
import { excerpt, readMinutes } from "@/lib/text";

export const dynamic = "force-dynamic";
export const metadata = { title: "文章" };

const SIZE = 6;

type Params = { q?: string; tag?: string; page?: string };

export default async function BlogPage({
  searchParams,
}: {
  searchParams: Promise<Params>;
}) {
  const params = await searchParams;
  const q = params.q?.trim() || undefined;
  const tag = params.tag?.trim() || undefined;
  const page = Math.max(1, Number(params.page) || 1);

  const [{ posts, total }, tags] = await Promise.all([
    searchPosts({ q, tag, page, size: SIZE }),
    listTags(),
  ]);

  const pages = Math.max(1, Math.ceil(total / SIZE));
  const href = (next: number) => {
    const sp = new URLSearchParams();
    if (q) sp.set("q", q);
    if (tag) sp.set("tag", tag);
    if (next > 1) sp.set("page", String(next));
    const query = sp.toString();
    return query ? `/blog?${query}` : "/blog";
  };

  return (
    <main id="main" className="wrap">
      <div className="page-head">
        <h1>全部文章</h1>
        <span className="count">共 {total} 篇</span>
      </div>
      <p className="page-sub">关于生活、图形与阅读的零散记录。</p>

      <div className="filters">
        <div className="tags">
          <Link className={tag ? "tag" : "tag is-active"} href={q ? `?q=${encodeURIComponent(q)}` : "/blog"}>
            全部
          </Link>
          {tags.map((item) => (
            <Link
              key={item}
              className={item === tag ? "tag is-active" : "tag"}
              href={`/blog?tag=${encodeURIComponent(item)}${q ? `&q=${encodeURIComponent(q)}` : ""}`}
            >
              {item}
            </Link>
          ))}
        </div>
        <form className="search" action="/blog">
          {tag && <input type="hidden" name="tag" value={tag} />}
          <input
            type="search"
            name="q"
            placeholder="搜索文章…"
            defaultValue={q}
            aria-label="搜索文章"
          />
          <button type="submit">搜索</button>
        </form>
      </div>

      {posts.length > 0 ? (
        <ul className="rows">
          {posts.map((post) => (
            <li key={post.id} className="row-item">
              <Link href={`/blog/${encodeURIComponent(post.slug)}`}>
                <div className="row-thumb" aria-hidden="true" />
                <div className="row-body">
                  <time dateTime={post.created_at}>{post.created_at.slice(0, 10)}</time>
                  <h3>{post.title}</h3>
                  <p>{excerpt(post.body, 120)}</p>
                  <div className="row-meta">
                    {parseTags(post.tags).map((item) => (
                      <span key={item} className="tag">
                        {item}
                      </span>
                    ))}
                    <span>约 {readMinutes(post.body)} 分钟</span>
                  </div>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <p className="empty">
          {q || tag ? (
            <>
              没有匹配的文章。<Link href="/blog">清空筛选</Link>
            </>
          ) : (
            <>
              还没有文章。<Link href="/admin">去后台</Link>发一篇，刷新就能看到。
            </>
          )}
        </p>
      )}

      {pages > 1 && (
        <nav className="pager" aria-label="分页">
          {page > 1 ? (
            <Link href={href(page - 1)}>上一页</Link>
          ) : (
            <span className="is-disabled">上一页</span>
          )}
          {Array.from({ length: pages }, (_, i) => i + 1).map((n) =>
            n === page ? (
              <span key={n} className="is-current" aria-current="page">
                {n}
              </span>
            ) : (
              <Link key={n} href={href(n)}>
                {n}
              </Link>
            ),
          )}
          {page < pages ? (
            <Link href={href(page + 1)}>下一页</Link>
          ) : (
            <span className="is-disabled">下一页</span>
          )}
        </nav>
      )}

      {tags.length > 0 && (
        <section className="section" id="tags">
          <div className="tagbar">
            <span className="tagbar-label">探索标签</span>
            {tags.map((item) => (
              <Link key={item} className="tag" href={`/blog?tag=${encodeURIComponent(item)}`}>
                # {item}
              </Link>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
