import Link from "next/link";
import { listPosts } from "@/lib/posts";
import PostList from "../post-list";

export const dynamic = "force-dynamic";
export const metadata = { title: "文章" };

export default async function BlogPage() {
  const posts = await listPosts();

  return (
    <main id="main" className="wrap">
      <p className="eyebrow">writing</p>
      <h1>文章</h1>
      <p className="lead">
        {posts.length > 0 ? `一共 ${posts.length} 篇。` : "这里迟早会有东西。"}
      </p>

      <section className="section">
        {posts.length > 0 ? (
          <PostList posts={posts} />
        ) : (
          <p className="empty">
            还没有文章。<Link href="/admin">去后台</Link>发一篇，刷新就能看到。
          </p>
        )}
      </section>
    </main>
  );
}
