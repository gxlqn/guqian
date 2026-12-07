export const metadata = { title: "关于" };

export default function AboutPage() {
  return (
    <main>
      <h1>关于</h1>
      <p className="lead">这里是你的自我介绍，改 app/about/page.tsx 就行。</p>
      <ul className="posts">
        <li>
          <a href="https://github.com/gxlqn">GitHub</a>
          <span>代码</span>
        </li>
        <li>
          <a href="mailto:3185862269@qq.com">邮箱</a>
          <span>联系</span>
        </li>
      </ul>
    </main>
  );
}
