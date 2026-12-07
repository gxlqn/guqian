export const metadata = { title: "关于" };

export default function AboutPage() {
  return (
    <main id="main" className="wrap">
      <p className="eyebrow">about</p>
      <h1>关于</h1>
      <p className="lead">
        这里写你是谁、在做什么。改 <code>app/about/page.tsx</code> 就行。
      </p>

      <ul className="link-list">
        <li>
          <a href="https://github.com/gxlqn">GitHub</a>
          <span>代码和实验</span>
        </li>
        <li>
          <a href="mailto:3185862269@qq.com">邮箱</a>
          <span>3185862269@qq.com</span>
        </li>
      </ul>
    </main>
  );
}
