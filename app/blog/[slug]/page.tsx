import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getPost } from "@/lib/posts";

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

  return (
    <main>
      <p className="eyebrow">
        <Link href="/blog">← 文章</Link>
      </p>
      <h1>{post.title}</h1>
      <p className="lead">{post.created_at.slice(0, 10)}</p>
      <article className="prose">{post.body}</article>
    </main>
  );
}
