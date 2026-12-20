# Fake 502 Worker

Cloudflare Workers 错误页演示。访问 `/` 会随机显示错误页，并返回对应的 HTTP 状态码。浏览器的 `/favicon.ico` 请求返回 204，其他路径返回 404。

页面标题和主错误代码始终显示响应的实际 HTTP 状态码。对于 Cloudflare 的 1xxx 错误，页面还会显示对应的 Cloudflare 错误编号。参见 [Cloudflare 1xxx 状态码对照表](https://developers.cloudflare.com/support/troubleshooting/http-status-codes/cloudflare-1xxx-errors/#http-status-codes)。

原始脚本保存在 `src/worker-noerr.js`，所有请求都返回 HTTP 200。

## 本地开发

使用 Node.js 22.12 或更高版本安装依赖并启动 Worker。

```sh
npm ci
npm run dev
```

启动后访问 [随机错误页](http://localhost:8787/)。运行 `node --test` 可验证错误状态码和资源路由，运行 `npm run deploy -- --dry-run` 可检查打包结果。

## GitHub 自动部署

将本目录的项目文件提交并推送到 GitHub 仓库的 `main` 分支。在 Cloudflare 控制台的 **Workers & Pages → Create application → GitHub** 中选择仓库。已有 Worker 可在 **Settings → Builds → Connect** 连接仓库。

| 设置 | 值 |
| --- | --- |
| Worker 名称 | `fake-502-worker` |
| 生产分支 | `main` |
| 根目录 | 仓库根目录，保留默认值 |
| 构建命令 | 留空 |
| 部署命令 | `npx wrangler deploy` |

如果连接已有 Worker，请将 `wrangler.jsonc` 的 `name` 改为控制台中的 Worker 名称。项目入口由其中的 `main` 字段指定，指向 `src/worker.js`。Workers Builds 会在收到生产分支的推送后运行部署命令。

[Cloudflare Workers Builds 文档](https://developers.cloudflare.com/workers/ci-cd/builds/)
