# 国内备案云服务器双站部署清单（`miyoox.com` + `design.miyoox.com`）

本目录提供国内备案云服务器的标准生产部署配置，确保备案域名全程直连国内接入商服务器（避免解析至海外 Vercel 触发接入商 IP 巡检取消备案）。

## 1. 域名与服务分流架构

| 域名                            | 站点定位                           | 构建产物 / 进程                        | Nginx 托管方式                                                 |
| ------------------------------- | ---------------------------------- | -------------------------------------- | -------------------------------------------------------------- |
| `miyoox.com` / `www.miyoox.com` | 个人开源项目目录门户               | `apps/miyoox-home/dist`                | 静态文件直出（`/var/www/miyoox-home`，`www` 301 归一至主域名） |
| `design.miyoox.com`             | 米由设计文档站与 `/brand` 品牌中心 | `apps/docsite`（PM2 `127.0.0.1:3100`） | HTTPS 反向代理转发至本机回环 `127.0.0.1:3100`                  |

两站页脚均已内置法定双备案号与官方图标跳转：

- **ICP 备案号**：`湘ICP备2026024787号-2`（跳转工信部备案管理系统）
- **公安联网备案号**：官方警徽图标 + `湘公网安备43072602000277号`（跳转全国互联网安全管理服务平台 `code=43072602000277`）

## 2. 服务器首次准备

1. **DNS 解析**：在域名解析控制台将 `@`（`miyoox.com`）、`www`、`design` 三条 `A` 记录指向你的国内备案服务器公网 IP。
2. **SSL 证书放置**：将申请好的证书放置于：
   - `/etc/nginx/ssl/miyoox.com/fullchain.pem` 与 `privkey.pem`
   - `/etc/nginx/ssl/design.miyoox.com/fullchain.pem` 与 `privkey.pem`
     （若使用 `*.miyoox.com` 通配符证书，可将两处路径指向同一套证书文件。）
3. **运行环境**：确保服务器已安装 Node.js（22+）、`pnpm`、`pm2`（`npm i -g pm2`）、`nginx` 与 `rsync`。

## 3. 一键构建并上线

在服务器克隆本仓库 `main` 分支后直接执行：

```bash
./deploy/deploy-server.sh
```

脚本会自动完成：

1. 构建 `@miyoo/miyoox-home` 并校验构建产物中已包含 `湘ICP备2026024787号-2` 与 `43072602000277`；
2. 注入 `NEXT_PUBLIC_SITE_URL` 构建 `@astryxdesign/docsite`（含 `/brand`、`/sitemap.xml` 与预览静态页）；
3. 同步静态门户至 `/var/www/miyoox-home`，通过 PM2 启动/热重载 `miyoo-docsite`（仅绑定 `127.0.0.1:3100`）；
4. 写入 `/etc/nginx/conf.d/miyoox.conf`，执行 `nginx -t` 语法自检并平滑 `systemctl reload nginx`。
