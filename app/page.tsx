import Link from "next/link";
import Scene from "./scene";

export default function Home() {
  return (
    <main>
      <p className="eyebrow">gxlqn</p>
      <h1>个人网站骨架</h1>
      <p className="lead">Next.js + Cloudflare Workers + D1 + WebGL 3D，一条链跑通。</p>

      <div className="stage">
        <Scene />
      </div>

      <nav className="actions">
        <Link href="/notes">写入数据库 →</Link>
      </nav>
    </main>
  );
}
