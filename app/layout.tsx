import type { Metadata } from "next";
import Link from "next/link";
import SiteNav from "./site-nav";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "gxlqn", template: "%s · gxlqn" },
  description: "个人网站：文章、项目和一些实验。",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN">
      <body>
        <a className="skip" href="#main">
          跳到主要内容
        </a>

        <header className="site-header">
          <div className="wrap header-inner">
            <Link href="/" className="brand">
              gxlqn
            </Link>
            <SiteNav />
          </div>
        </header>

        {children}

        <footer className="site-footer">
          <div className="wrap">
            <span>© gxlqn</span>
            <span>Next.js · Cloudflare Workers · D1</span>
          </div>
        </footer>
      </body>
    </html>
  );
}
