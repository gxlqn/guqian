# gxlqn 个人网站

Next.js 16 + vinext → Cloudflare Workers，数据库 D1，首页是 three.js 的涂山苏苏 3D 场景。

线上一份：https://gxlqn-website.3185862269.workers.dev

## 页面

| 路径 | 内容 |
|---|---|
| `/` | 首页：涂山苏苏 3D 场景 + 最新 3 篇文章 |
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
app/susu-scene.tsx     3D 场景（客户端组件，three.js 直接操作 canvas）
public/models/susu.glb 场景模型（11 MB，gltf-transform 压过）
app/blog/page.tsx      文章列表
app/blog/[slug]/page.tsx 文章详情
app/admin/page.tsx     后台
app/admin/actions.ts   Server Actions：登录 / 发布 / 删除
lib/posts.ts           D1 读写（建表、增删查）
lib/auth.ts            ADMIN_TOKEN 校验
cloudflare.config.ts   Worker 配置与绑定
```

## 数据

表 `posts(slug, title, body, tags, created_at)`，第一篇文章列表被访问时自动创建；`tags` 为逗号分隔的标签。
正式加字段前应该换成真正的 D1 migration（现在 `lib/posts.ts` 里有 `shortcut:` 注释标记）。

## 3D 场景

`app/susu-scene.tsx` 用原生 three.js 加载 `public/models/susu.glb`：

- 拖拽旋转、滚轮缩放、右键平移，`R` 重置视角
- 风吹飘动是顶点着色器（全身摆 + 头发/飘带局部飘），花瓣用 `InstancedMesh`
- HUD 开关：自动旋转 / 风吹飘动 / 线框 / 场景装饰
- 只对名字以 `Hong` 开头的网格做风力，换模型时按名字改

模型 11 MB，第一次打开要等几秒。换模型后按同样方式压：

```bash
npx @gltf-transform/cli@4 optimize 新模型.glb public/models/susu.glb \
  --compress false --flatten false --join false --palette false --simplify false \
  --texture-compress webp --texture-size 2048
```

**不要开 `--compress quantize`**：量化后的顶点会被风力着色器放大成错位/撕裂的纸片。
`--flatten` / `--join` 也会把 `Hong_*` 网格合并掉，风力就找不到目标了。
