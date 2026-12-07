import Link from "next/link";
import { listPosts } from "@/lib/posts";
import Scene from "./scene";

export const dynamic = "force-dynamic";

export default async function Home() {
  const posts = await listPosts(3);

  return (
    <main>
      <p className="eyebrow">gxlqn</p>
      <h1>写点东西，做点东西</h1>
      <p className="lead">Next.js + Cloudflare Workers + D1，首页是一个 WebGL 场景。</p>

      <div className="stage">
        <Scene />
      </div>

      <h2>最近</h2>
      <ul className="posts">
        {posts.map((post) => (
          <li key={post.id}>
            <Link href={`/blog/${encodeURIComponent(post.slug)}`}>{post.title}</Link>
            <time>{post.created_at.slice(0, 10)}</time>
          </li>
        ))}
      </ul>
      {posts.length === 0 && (
        <p className="lead">
          还没有文章。<Link href="/admin">去后台</Link>发第一篇。
        </p>
      )}
    </main>
  );
}
