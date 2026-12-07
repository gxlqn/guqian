import Link from "next/link";
import { listPosts } from "@/lib/posts";
import PostList from "./post-list";
import SusuScene from "./susu-scene";

export const dynamic = "force-dynamic";

export default async function Home() {
  const posts = await listPosts(3);

  return (
    <main id="main" className="wrap">
      <section className="hero">
        <p className="eyebrow">gxlqn</p>
        <h1>
          先写点东西
          <br />
          <span className="grad">再把东西做出来</span>
        </h1>
        <p className="lead">
          Next.js 跑在 Cloudflare Workers 上，数据存 D1，首页是一个 WebGL 场景。
        </p>
        <div className="hero-actions">
          <Link className="btn primary" href="/blog">
            看文章
          </Link>
          <Link className="btn" href="/about">
            关于我
          </Link>
        </div>
      </section>

      <section className="stage susu-stage" aria-label="可旋转的 3D 场景">
        <SusuScene />
      </section>
      <p className="credit">
        3D 模型：
        <a href="https://sketchfab.com/3d-models/82a09cb3d14e474bbfc29dc7334eff3d">
          涂山红红（场景）
        </a>{" "}
        by Risama · CC BY-NC 4.0
      </p>

      <section className="section">
        <div className="section-head">
          <h2>最近</h2>
          {posts.length > 0 && (
            <Link className="more" href="/blog">
              全部文章 →
            </Link>
          )}
        </div>

        {posts.length > 0 ? (
          <PostList posts={posts} />
        ) : (
          <p className="empty">
            还没有文章。<Link href="/admin">去后台</Link>发第一篇。
          </p>
        )}
      </section>
    </main>
  );
}
