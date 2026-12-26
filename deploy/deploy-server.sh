#!/usr/bin/env bash
# Copyright (c) MiYoo.
#
# One-command domestic server build & deployment script for:
#   - miyoox.com        (static portal from apps/miyoox-home/dist -> /var/www/miyoox-home)
#   - design.miyoox.com (Next.js docsite via PM2 on 127.0.0.1:3100 behind Nginx reverse proxy)

set -euo pipefail

REPO_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
WEB_ROOT="${WEB_ROOT:-/var/www/miyoox-home}"
ACME_ROOT="${ACME_ROOT:-/var/www/acme}"
NGINX_CONF_DEST="${NGINX_CONF_DEST:-/etc/nginx/conf.d/miyoox.conf}"
DESIGN_DOMAIN="${DESIGN_DOMAIN:-design.miyoox.com}"
DOCSITE_PORT="${DOCSITE_PORT:-3100}"
INSTALL_NGINX="${INSTALL_NGINX:-1}"
HTTPS_SCHEME="https"
HTTP_SCHEME="http"

export NEXT_PUBLIC_SITE_URL="${HTTPS_SCHEME}://${DESIGN_DOMAIN}"
export DESIGN_DOMAIN
export DOCSITE_PORT

cd "${REPO_ROOT}"

echo "==> [1/5] Installing workspace dependencies..."
pnpm install --frozen-lockfile

echo "==> [2/5] Building miyoox.com static portal (@miyoo/miyoox-home)..."
pnpm --filter @astryxdesign/core build
pnpm --filter @zhoujieh/miyoo-design build
pnpm --filter @miyoo/miyoox-home build

if ! grep -q "湘ICP备2026024787号-2" apps/miyoox-home/dist/index.html && \
   ! grep -rq "湘ICP备2026024787号-2" apps/miyoox-home/dist/assets/; then
  echo "ERROR: ICP filing number missing from apps/miyoox-home/dist!" >&2
  exit 1
fi
if ! grep -q "43072602000277" apps/miyoox-home/dist/index.html && \
   ! grep -rq "43072602000277" apps/miyoox-home/dist/assets/; then
  echo "ERROR: Public Security filing number missing from apps/miyoox-home/dist!" >&2
  exit 1
fi

echo "==> [3/5] Building design.miyoox.com docsite (@astryxdesign/docsite)..."
NODE_OPTIONS="${NODE_OPTIONS:---max-old-space-size=4096}" pnpm miyoo:site:build

echo "==> [4/5] Syncing miyoox.com static bundle to ${WEB_ROOT} and reloading PM2..."
sudo mkdir -p "${WEB_ROOT}" "${ACME_ROOT}"
sudo rsync -a --delete "${REPO_ROOT}/apps/miyoox-home/dist/" "${WEB_ROOT}/"

if command -v pm2 >/dev/null 2>&1; then
  pm2 startOrReload "${REPO_ROOT}/deploy/ecosystem.config.cjs" --update-env
  pm2 save
else
  echo "ERROR: pm2 not found. Install globally with: npm install -g pm2" >&2
  exit 1
fi

echo "==> [5/5] Validating and reloading Nginx..."
if [ "${INSTALL_NGINX}" = "1" ]; then
  if [ -f "/etc/nginx/ssl/miyoox.com/fullchain.pem" ] && [ -f "/etc/nginx/ssl/design.miyoox.com/fullchain.pem" ]; then
    sudo cp "${REPO_ROOT}/deploy/nginx/miyoox.conf" "${NGINX_CONF_DEST}"
    sudo nginx -t
    sudo systemctl reload nginx
  else
    echo "WARN: SSL certificates not yet found at /etc/nginx/ssl/{miyoox.com,design.miyoox.com}/fullchain.pem." >&2
    echo "      Static files (${WEB_ROOT}) and PM2 service (127.0.0.1:${DOCSITE_PORT}) are already live." >&2
    echo "      Once SSL certs are placed, run: sudo cp ${REPO_ROOT}/deploy/nginx/miyoox.conf ${NGINX_CONF_DEST} && sudo nginx -t && sudo systemctl reload nginx" >&2
  fi
fi

echo "==> Verifying loopback health on 127.0.0.1:${DOCSITE_PORT}..."
sleep 2
curl -fsS -o /dev/null "${HTTP_SCHEME}://127.0.0.1:${DOCSITE_PORT}/"
echo "SUCCESS: miyoox.com (${WEB_ROOT}) and design.miyoox.com (127.0.0.1:${DOCSITE_PORT}) are live."
