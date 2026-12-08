import Link from "next/link";
import { listPosts, listTags } from "@/lib/posts";
import PostCards from "./post-cards";
import SusuScene from "./susu-scene";

export const dynamic = "force-dynamic";

export default async function Home() {
  const [posts, tags] = await Promise.all([listPosts(3), listTags()]);

  return (
    <main id="main" className="home">
      <section className="hero">
        <div className="wrap hero-grid">
          <div className="hero-copy">
            <p className="eyebrow">欢迎来到我的精神自留地</p>
            <h1>
              先写点东西，
              <br />
              再把东西做出来。
            </h1>
            <p className="lead">
              Next.js 跑在 Cloudflare Workers 上，数据存 D1，首页是一个 WebGL 场景。愿每一段文字都能像午后温柔的风，陪你安静地待一会儿。
            </p>
            <div className="hero-actions">
              <Link className="btn primary" href="/blog">
                阅读文章
              </Link>
              <Link className="btn" href="/about">
                关于我
              </Link>
            </div>
          </div>

          <div className="hero-stage">
            <div className="stage susu-stage" aria-label="可旋转的 3D 场景">
              <SusuScene />
            </div>
            <p className="stage-hint">拖拽旋转 · 滚轮缩放</p>
            <p className="credit">
              3D 模型：
              <a href="https://sketchfab.com/3d-models/82a09cb3d14e474bbfc29dc7334eff3d">
                涂山红红（场景）
              </a>{" "}
              by Risama · CC BY-NC 4.0
            </p>
          </div>
        </div>
      </section>

      <section className="wrap section" id="articles">
        <div className="section-head">
          <h2>最新文章</h2>
          {posts.length > 0 && (
            <Link className="more" href="/blog">
              查看全部 →
            </Link>
          )}
        </div>

        {posts.length > 0 ? (
          <PostCards posts={posts} />
        ) : (
          <p className="empty">
            还没有文章。<Link href="/admin">去后台</Link>发第一篇。
          </p>
        )}
      </section>

      {tags.length > 0 && (
        <section className="wrap section" id="tags">
          <div className="tagbar">
            <span className="tagbar-label">探索标签</span>
            {tags.map((tag) => (
              <Link key={tag} className="tag" href={`/blog?tag=${encodeURIComponent(tag)}`}>
                # {tag}
              </Link>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
