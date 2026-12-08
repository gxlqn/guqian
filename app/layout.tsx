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
            <div className="site-nav-wrap">
              <SiteNav />
              <Link href="/about" className="avatar" aria-label="关于我">
                g
              </Link>
            </div>
          </div>
        </header>

        {children}

        <footer className="site-footer">
          <div className="wrap">
            <span>© {new Date().getFullYear()} gxlqn</span>
            <span>
              <a href="https://github.com/gxlqn">GitHub</a> · Next.js · Cloudflare
              Workers · D1
            </span>
          </div>
        </footer>
      </body>
    </html>
  );
}
