# gxlqn 个人网站

Next.js 16 + vinext → Cloudflare Workers，数据库 D1，首页是 WebGL 3D 场景。

## 本地

```bash
npm run dev        # http://localhost:3000
npm run build      # 生产构建
npm run start      # 本地跑生产版本（http://localhost:4173）
```

`/notes` 页面演示了写入 D1：提交后刷新数据还在，说明数据库链路通了。

## 部署到 Cloudflare

```bash
npx cf login       # 浏览器里授权一次
npm run deploy     # 自动创建/复用名为 gxlqn-db 的 D1，并部署 Worker
```

部署后地址是 `gxlqn-website.<你的子域>.workers.dev`。

## 目录

```
app/page.tsx       首页
app/scene.tsx      3D 场景（客户端组件，three.js）
app/notes/page.tsx 数据库演示页（Server Component + Server Action）
lib/db.ts          D1 访问层
cloudflare.config.ts  Worker 配置 / 绑定
```

## 换掉 3D 场景

`app/scene.tsx` 里把 `<torusKnotGeometry>` 换成模型：

```tsx
const { scene } = useGLTF("/model.glb");       // 需要 npm i @react-three/drei
return <primitive object={scene} />;
```

模型放 `public/`，压缩到 1 MB 以内再上线。
