import { bindings, defineConfig, defineWorker } from "cf/config";

export default defineConfig({
  worker: defineWorker({
    name: "gxlqn-website",
    entrypoint: "vinext/server/fetch-handler",
    compatibilityDate: "2026-12-07",
    assets: {
      htmlHandling: "none",
      notFoundHandling: "none",
      runWorkerFirst: ["/*", "!/_next/static/*", "!/*/_next/static/*"],
    },
    env: {
      ASSETS: bindings.assets(),
      // 本地 dev 自动建库；部署时用 `vinext-cloudflare deploy` 自动创建
      DB: bindings.d1({ name: "gxlqn-db" }),
      // 后台口令，用 `npx cf workers secrets update ADMIN_TOKEN` 设置；未设置时后台关闭
      ADMIN_TOKEN: bindings.secret(),
    },
  }),
});
