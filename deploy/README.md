# 国内备案云服务器双站部署清单（`miyoox.com` + `design.miyoox.com`）

本目录提供国内正式服 `miyoo-cloud`（`ubuntu@43.138.152.12`）的 **Caddy + `systemd` + `/srv/`** 标准生产部署配置，确保备案域名全程直连国内接入商服务器（避免解析至海外 Vercel 触发接入商 IP 巡检取消备案）。

## 1. 域名与服务分流架构

| 域名                            | 站点定位                           | 构建产物 / 进程                                     | Caddy 托管方式（`/etc/caddy/sites.d/`）                                     |
| ------------------------------- | ---------------------------------- | --------------------------------------------------- | --------------------------------------------------------------------------- |
| `miyoox.com` / `www.miyoox.com` | 个人开源项目目录门户               | `apps/miyoox-home/dist`                             | `05-home.caddy`：静态直出 `/srv/miyoox-home`（HTTP 与 `www` 均 `301` 归一） |
| `design.miyoox.com`             | 米由设计文档站与 `/brand` 品牌中心 | `apps/docsite`（`systemd` `miyoo-docsite.service`） | `15-design.caddy`：HTTPS 反代至回环 `127.0.0.1:3100`                        |

TLS 证书由 `/etc/caddy/Caddyfile` 中定义的 `(tencent_tls)`（腾讯云 DNS 自动证书）统一签发与续期，并通过 `import /etc/caddy/sites.d/*.caddy` 加载各站点配置。

两站页脚均已内置法定双备案号与官方图标跳转：

- **ICP 备案号**：`湘ICP备2026024787号-2`（跳转工信部备案管理系统）
- **公安联网备案号**：官方警徽图标 + `湘公网安备43072602000277号`（跳转全国互联网安全管理服务平台 `code=43072602000277`）

## 2. 目录与配置文件清单

| 仓库文件                               | 服务器目标路径                              | 说明                                          |
| -------------------------------------- | ------------------------------------------- | --------------------------------------------- |
| `deploy/caddy/05-home.caddy`           | `/etc/caddy/sites.d/05-home.caddy`          | `miyoox.com` 静态门户与 `301` 规范化跳转      |
| `deploy/caddy/15-design.caddy`         | `/etc/caddy/sites.d/15-design.caddy`        | `design.miyoox.com` 反向代理 `127.0.0.1:3100` |
| `deploy/systemd/miyoo-docsite.service` | `/etc/systemd/system/miyoo-docsite.service` | Docsite `systemd` 守护单元（只监听回环地址）  |
| `deploy/push-from-mac.sh`              | 本地 Mac 执行                               | 本地构建双站并推送至 `/srv/`、重载服务        |
| `deploy/deploy-server.sh`              | 服务器 `/srv/miyoo-design` 执行             | 在服务器上构建双站并同步、重载服务            |

## 3. 服务器首次准备

1. **DNS 解析**：将 `@`（`miyoox.com`）、`www`、`design` 三条 `A` 记录指向 `43.138.152.12`。
2. **Caddy 主配置**：确认 `/etc/caddy/Caddyfile` 已定义 `(tencent_tls)` 并包含 `import /etc/caddy/sites.d/*.caddy`。
3. **运行环境**：确认服务器已安装 Node.js（`/usr/local/bin/node`）、`pnpm`、`caddy` 与 `rsync`。

## 4. 两种一键上线方式（任选其一）

### 方式 A：从本地 Mac 构建并直推服务器（推荐，适合轻量云主机）

直接在本地 Mac 仓库根目录执行（默认目标 SSH 别名 `miyoo-cloud`，也可显式传入 `user@ip`）：

```bash
./deploy/push-from-mac.sh
# 或指定目标与参数：
# ./deploy/push-from-mac.sh ubuntu@43.138.152.12
# SKIP_LOCAL_BUILD=1 ./deploy/push-from-mac.sh miyoo-cloud
# INSTALL_CADDY=0 ./deploy/push-from-mac.sh miyoo-cloud
```

### 方式 B：在服务器上拉取仓库构建上线（适合 4G+ 内存服务器）

先在本地推送 `git push origin main`，然后在服务器 `/srv/miyoo-design` 执行：

```bash
./deploy/deploy-server.sh
```

两个脚本均会自动校验双站产物包含 `湘ICP备2026024787号-2`、`43072602000277` 与警徽图标 `mps-beian.png`，安装并重启 `miyoo-docsite.service`，通过 `sudo caddy validate --config /etc/caddy/Caddyfile` 后平滑重载 Caddy，最后轮询 `http://127.0.0.1:3100/`（最多 20 秒）确认服务健康；超时会打印 `journalctl` 最近 40 行日志并退出非零状态码。
