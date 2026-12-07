import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "gxlqn", template: "%s · gxlqn" },
  description: "个人网站：文章、项目和一些实验。",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN">
      <body>
        <header className="site-header">
          <Link href="/" className="brand">
            gxlqn
          </Link>
          <nav>
            <Link href="/blog">文章</Link>
            <Link href="/about">关于</Link>
          </nav>
        </header>
        {children}
      </body>
    </html>
  );
}
