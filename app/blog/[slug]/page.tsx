import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getNeighbors, getPost, parseTags } from "@/lib/posts";
import { readMinutes } from "@/lib/text";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

// vinext 传进来的 slug 是 URL 编码过的，Next 原版是解码过的，两种都兼容
function slugOf(raw: string) {
  try {
    return decodeURIComponent(raw);
  } catch {
    return raw;
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = await getPost(slugOf((await params).slug));
  return { title: post?.title ?? "文章不存在" };
}

export default async function PostPage({ params }: Props) {
  const post = await getPost(slugOf((await params).slug));
  if (!post) notFound();

  const { prev, next } = await getNeighbors(post);

  return (
    <main id="main" className="wrap">
      <Link className="back" href="/blog">
        ← 全部文章
      </Link>

      <article className="post-page">
        <header className="post-head">
          <div className="post-meta">
            {parseTags(post.tags).map((tag) => (
              <Link key={tag} className="tag" href={`/blog?tag=${encodeURIComponent(tag)}`}>
                {tag}
              </Link>
            ))}
            <time dateTime={post.created_at}>{post.created_at.slice(0, 10)}</time>
            <span>约 {readMinutes(post.body)} 分钟</span>
          </div>
          <h1>{post.title}</h1>
        </header>

        <div className="prose">{post.body}</div>
      </article>

      {(prev || next) && (
        <div className="prevnext">
          {prev ? (
            <Link href={`/blog/${encodeURIComponent(prev.slug)}`}>
              <span>上一篇</span>
              <strong>{prev.title}</strong>
            </Link>
          ) : (
            <span />
          )}
          {next ? (
            <Link className="next" href={`/blog/${encodeURIComponent(next.slug)}`}>
              <span>下一篇</span>
              <strong>{next.title}</strong>
            </Link>
          ) : (
            <span />
          )}
        </div>
      )}
    </main>
  );
}
