import Link from "next/link";
import type { Post } from "@/lib/posts";
import { parseTags } from "@/lib/posts";
import { excerpt } from "@/lib/text";

export default function PostCards({ posts }: { posts: Post[] }) {
  return (
    <ul className="cards">
      {posts.map((post) => {
        const tag = parseTags(post.tags)[0];
        return (
          <li key={post.id} className="card">
            <Link href={`/blog/${encodeURIComponent(post.slug)}`}>
              <div className="card-thumb" aria-hidden="true" />
              <div className="card-body">
                <time dateTime={post.created_at}>{post.created_at.slice(0, 10)}</time>
                <h3>{post.title}</h3>
                <p>{excerpt(post.body)}</p>
                <div className="card-foot">
                  {tag && <span className="tag">{tag}</span>}
                </div>
              </div>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
