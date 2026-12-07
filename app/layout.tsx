import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "gxlqn",
  description: "个人网站 —— Next.js + Cloudflare Workers + D1 + 3D",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
