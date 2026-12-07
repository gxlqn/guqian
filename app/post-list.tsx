import Link from "next/link";
import type { Post } from "@/lib/posts";

function excerpt(body: string) {
  const first = body.split("\n").find((line) => line.trim()) ?? "";
  return first.length > 90 ? `${first.slice(0, 90)}…` : first;
}

export default function PostList({ posts }: { posts: Post[] }) {
  return (
    <ul className="post-list">
      {posts.map((post) => (
        <li key={post.id} className="post-item">
          <Link href={`/blog/${encodeURIComponent(post.slug)}`}>
            <h3>{post.title}</h3>
            <time dateTime={post.created_at}>{post.created_at.slice(0, 10)}</time>
            <p>{excerpt(post.body)}</p>
          </Link>
        </li>
      ))}
    </ul>
  );
}
