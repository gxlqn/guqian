# gxlqn 个人网站

Next.js 16 + vinext → Cloudflare Workers，数据库 D1，首页是 WebGL 3D 场景。

线上一份：https://gxlqn-website.3185862269.workers.dev

## 页面

| 路径 | 内容 |
|---|---|
| `/` | 首页：3D 场景 + 最新 3 篇文章 |
| `/blog` | 文章列表 |
| `/blog/<slug>` | 文章详情 |
| `/about` | 关于（改 `app/about/page.tsx`） |
| `/admin` | 后台：登录后发文章、删文章 |

## 本地

```bash
npm run dev        # http://localhost:3000
npm run build      # 生产构建
npm run start      # 本地跑生产版本（http://localhost:4173）
npm run deploy     # 部署到 Cloudflare
```

本地后台口令在 `.dev.vars`（已 gitignore）。线上口令是 Worker secret `ADMIN_TOKEN`，未设置时 `/admin` 显示"后台未启用"，写入口不会暴露。

改口令：

```bash
npx cf workers secrets update ADMIN_TOKEN --worker gxlqn-website --type secret_text --text 新口令
npm run deploy
```

## 结构

```
app/page.tsx           首页
app/scene.tsx          3D 场景（客户端组件，three.js）
app/blog/page.tsx      文章列表
app/blog/[slug]/page.tsx 文章详情
app/admin/page.tsx     后台
app/admin/actions.ts   Server Actions：登录 / 发布 / 删除
lib/posts.ts           D1 读写（建表、增删查）
lib/auth.ts            ADMIN_TOKEN 校验
cloudflare.config.ts   Worker 配置与绑定
```

## 数据

表 `posts(slug, title, body, created_at)`，第一篇文章列表被访问时自动创建。
正式加字段前应该换成真正的 D1 migration（现在 `lib/posts.ts` 里有 `shortcut:` 注释标记）。

## 换掉 3D 场景

`app/scene.tsx` 里把 `<torusKnotGeometry>` 换成模型：

```tsx
const { scene } = useGLTF("/model.glb");       // 需要 npm i @react-three/drei
return <primitive object={scene} />;
```

模型放 `public/`，压缩到 1 MB 以内再上线。
