# 国内备案云服务器双站部署清单（`miyoox.com` + `design.miyoox.com`）

本目录提供国内正式服 `miyoo-cloud`（`ubuntu@43.138.152.12`）的 **Caddy + `systemd` + `/srv/`** 标准生产部署配置，确保所有已备案域名直连国内接入商服务器，满足 ICP 与公安联网备案规范。完整访问与治理口径见 [docs/部署与访问.md](../docs/部署与访问.md)。

## 1. 域名与服务分流架构

| 域名 / 入口                                    | 站点定位                             | 构建产物 / 进程                                     | Caddy 托管方式（`/etc/caddy/sites.d/`）                                                                                                        |
| ---------------------------------------------- | ------------------------------------ | --------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| `miyoox.com` / `www.miyoox.com`（含 `/brand`） | 米由官方门户与 `/brand` 品牌资源中心 | `apps/miyoox-home/dist`                             | `05-home.caddy`：静态直出 `/srv/miyoox-home`（HTTP 与 `www` 均 `301` 归一；`/brand` 重写至 `/index.html`，`/brand/*` 静态直出）                |
| `design.miyoox.com`                            | 米由设计系统文档站                   | `apps/docsite`（`systemd` `miyoo-docsite.service`） | `15-design.caddy`：HTTPS 反代至回环 `127.0.0.1:3100`；`/brand` 精确 `301` 至 `https://miyoox.com/brand`，`/brand/*` 与 `/mcp/brand` 保持 `200` |

TLS 证书由 `/etc/caddy/Caddyfile` 中定义的 `(tencent_tls)`（腾讯云 DNS 自动证书）统一签发与续期，并通过 `import /etc/caddy/sites.d/*.caddy` 加载各站点配置。

两站页脚均已内置法定双备案号与官方图标跳转，并纳入发布前强制断言：

- **ICP 备案号**：`湘ICP备2026024787号-2`（跳转工信部备案管理系统）
- **公安联网备案号**：官方警徽图标（`mps-beian.png`）+ `湘公网安备43072602000277号`（跳转全国互联网安全管理服务平台 `code=43072602000277`）

## 2. 目录与配置文件清单

| 仓库文件                               | 服务器目标路径                              | 说明                                                                        |
| -------------------------------------- | ------------------------------------------- | --------------------------------------------------------------------------- |
| `deploy/caddy/05-home.caddy`           | `/etc/caddy/sites.d/05-home.caddy`          | `miyoox.com` 静态门户、`/brand` SPA 规则与 `301` 规范化跳转                 |
| `deploy/caddy/15-design.caddy`         | `/etc/caddy/sites.d/15-design.caddy`        | `design.miyoox.com` 反向代理 `127.0.0.1:3100` 与 `/brand` 精确重定向        |
| `deploy/systemd/miyoo-docsite.service` | `/etc/systemd/system/miyoo-docsite.service` | Docsite `systemd` 守护单元（严格仅监听 `127.0.0.1:3100`）                   |
| `deploy/push-from-mac.sh`              | 本地 Mac 执行                               | 支持 `--only home\|design\|all` 的单站 / 全量构建、推送、重载与线上探活脚本 |
| `deploy/deploy-server.sh`              | 服务器 `/srv/miyoo-design` 执行             | 服务端应急全量构建、同步与重载脚本                                          |

## 3. 按需单站 / 全量发布（推荐：本地 Mac 构建直推）

在仓库根目录直接运行标准 `pnpm` 发布命令（底层调用 `deploy/push-from-mac.sh`）：

### 3.1 10 秒快车道：仅发布门户与品牌中心（`miyoox.com`）

```bash
pnpm deploy:home
# 等价于：./deploy/push-from-mac.sh --only home miyoo-cloud
```

- 仅构建 `@miyoo/miyoox-home`（仅当 `@astryxdesign/core/dist` 或 `packages/miyoo-design/dist` 等前置产物缺失时才补跑最小依赖链，不重编全套 31 个包）。
- 强制断言双备案号、`mps-beian.png` 与 `brand/manifest.json`。
- 仅同步 `/srv/miyoox-home` 并更新 `05-home.caddy` 后校验重载 Caddy，**绝不触碰 `/srv/miyoo-design`，绝不重启 `miyoo-docsite.service`**。
- 自动探活 `https://miyoox.com/`、`https://miyoox.com/brand`、`https://miyoox.com/brand/manifest.json`、`https://miyoox.com/mps-beian.png` 均返回 `200`。

### 3.2 独立发布米由设计系统文档站（`design.miyoox.com`）

```bash
pnpm deploy:design
# 等价于：./deploy/push-from-mac.sh --only design miyoo-cloud
```

- 构建前自动清理陈旧 `apps/docsite/.next/dev`（保留热编译缓存 `.next/cache`），防止旧 dev 类型缓存阻断 `next build`。
- 执行 `pnpm miyoo:build` 与 `NEXT_PUBLIC_SITE_URL="https://design.miyoox.com" pnpm miyoo:site:build`，强制断言双备案号与 `apps/docsite/public/images/mps-beian.png`。
- 同步 `/srv/miyoo-design`，云端安装生产依赖，更新并重启 `miyoo-docsite.service`，更新 `15-design.caddy` 并校验重载 Caddy。
- 自动探活本机环回 `http://127.0.0.1:3100/` 与线上 `https://design.miyoox.com/`（`200`）、`https://design.miyoox.com/brand`（`301` → `https://miyoox.com/brand`）、`https://design.miyoox.com/brand/stickers/logo-buddy-03-focus.webp`（`200`）。

### 3.3 全量双站发布

```bash
pnpm deploy:all
# 等价于：./deploy/push-from-mac.sh --only all miyoo-cloud
```

也支持直接调用脚本自定义目标主机或参数（参数顺序不限，支持 `DEPLOY_TARGET=home|design|all`）：

```bash
./deploy/push-from-mac.sh --help
./deploy/push-from-mac.sh --only home ubuntu@43.138.152.12
./deploy/push-from-mac.sh miyoo-cloud --only design
SKIP_LOCAL_BUILD=1 ./deploy/push-from-mac.sh --only home miyoo-cloud
```

## 4. 服务端应急发布（适合 4G+ 内存服务器）

当本地 Mac 不可用时，可先将代码推送至 `origin/main`，再登录服务器 `/srv/miyoo-design` 执行：

```bash
git pull --ff-only origin main
./deploy/deploy-server.sh
```

脚本会自动清理陈旧 `apps/docsite/.next/dev`（保留 `.next/cache`）、校验双站备案产物与 `brand/manifest.json`、同步 `/srv/miyoox-home`、重启 `miyoo-docsite.service`、校验并重载 Caddy，并轮询 `http://127.0.0.1:3100/` 确认健康（失败时输出 `journalctl` 最近 40 行日志）。

## 5. 上线必验 4 项清单

1. **门户与品牌中心可用**：`https://miyoox.com/`、`https://miyoox.com/brand`、`https://miyoox.com/brand/manifest.json`、`https://miyoox.com/mps-beian.png` 均返回 `200`，且 `http://` 与 `www.miyoox.com` `301` 归一至 `https://miyoox.com`。
2. **文档站与跨站分流正常**：`https://design.miyoox.com/` 返回 `200`，`https://design.miyoox.com/brand` 返回 `301` → `https://miyoox.com/brand`，`https://design.miyoox.com/brand/stickers/logo-buddy-03-focus.webp` 返回 `200`。
3. **双备案标识合规**：两站页脚均完整展示 `湘ICP备2026024787号-2`、警徽图标与 `湘公网安备43072602000277号` 且外链正确。
4. **环回隔离与运行健康**：`miyoo-docsite.service` 仅绑定 `127.0.0.1:3100` 且处于 `active (running)`，文档站主题切换、组件预览与 Playground 功能正常。
