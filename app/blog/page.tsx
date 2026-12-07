import Link from "next/link";
import { listPosts } from "@/lib/posts";

export const dynamic = "force-dynamic";
export const metadata = { title: "文章" };

export default async function BlogPage() {
  const posts = await listPosts();

  return (
    <main>
      <h1>文章</h1>
      <p className="lead">共 {posts.length} 篇。</p>

      <ul className="posts">
        {posts.map((post) => (
          <li key={post.id}>
            <Link href={`/blog/${encodeURIComponent(post.slug)}`}>{post.title}</Link>
            <time>{post.created_at.slice(0, 10)}</time>
          </li>
        ))}
      </ul>
      {posts.length === 0 && <p className="lead">还没有文章，去后台发一篇。</p>}
    </main>
  );
}
