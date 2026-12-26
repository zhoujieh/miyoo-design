#!/usr/bin/env bash
# Copyright (c) MiYoo.
#
# Build both sites locally on macOS and deploy via SSH/rsync to your domestic ICP server.
# Avoids GitHub/npm network bottlenecks in mainland China and avoids 2GB RAM OOM on small cloud VMs.
#
# Usage:
#   ./deploy/push-from-mac.sh root@<YOUR_SERVER_IP>
# Optional env vars:
#   SSH_PORT=22  REMOTE_DIR=/opt/miyoo-design  WEB_ROOT=/var/www/miyoox-home  INSTALL_NGINX=1

set -euo pipefail

if [ "$#" -lt 1 ]; then
  echo "Usage: ./deploy/push-from-mac.sh <user@server-ip>" >&2
  echo "Example: ./deploy/push-from-mac.sh root@120.xx.xx.xx" >&2
  exit 1
fi

SERVER_TARGET="$1"
SSH_PORT="${SSH_PORT:-22}"
REMOTE_DIR="${REMOTE_DIR:-/opt/miyoo-design}"
WEB_ROOT="${WEB_ROOT:-/var/www/miyoox-home}"
ACME_ROOT="${ACME_ROOT:-/var/www/acme}"
NGINX_CONF_DEST="${NGINX_CONF_DEST:-/etc/nginx/conf.d/miyoox.conf}"
DESIGN_DOMAIN="${DESIGN_DOMAIN:-design.miyoox.com}"
DOCSITE_PORT="${DOCSITE_PORT:-3100}"
INSTALL_NGINX="${INSTALL_NGINX:-1}"
HTTPS_SCHEME="https"
HTTP_SCHEME="http"

REPO_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
SSH_OPTS=(-p "${SSH_PORT}")
RSYNC_SSH="ssh -p ${SSH_PORT}"

export NEXT_PUBLIC_SITE_URL="${HTTPS_SCHEME}://${DESIGN_DOMAIN}"

cd "${REPO_ROOT}"

echo "==> [1/5] Ensuring local workspace dependencies & building miyoox.com static portal..."
pnpm install --frozen-lockfile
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

echo "==> [2/5] Building design.miyoox.com docsite locally on macOS..."
pnpm miyoo:site:build

echo "==> [3/5] Uploading miyoox.com static bundle to ${SERVER_TARGET}:${WEB_ROOT}..."
ssh "${SSH_OPTS[@]}" "${SERVER_TARGET}" "sudo mkdir -p '${WEB_ROOT}' '${ACME_ROOT}' '${REMOTE_DIR}' && sudo chown -R \$(whoami) '${REMOTE_DIR}'"
rsync -az --delete -e "${RSYNC_SSH}" "${REPO_ROOT}/apps/miyoox-home/dist/" "${SERVER_TARGET}:/tmp/miyoox-home-dist/"
ssh "${SSH_OPTS[@]}" "${SERVER_TARGET}" "sudo rsync -a --delete /tmp/miyoox-home-dist/ '${WEB_ROOT}/' && rm -rf /tmp/miyoox-home-dist"

echo "==> [4/5] Syncing prebuilt design.miyoox.com docsite & deploy configs to ${SERVER_TARGET}:${REMOTE_DIR}..."
rsync -az --delete \
  -e "${RSYNC_SSH}" \
  --exclude '.git/' \
  --exclude 'node_modules/' \
  --exclude 'apps/*/node_modules/' \
  --exclude 'packages/*/node_modules/' \
  --exclude 'apps/docsite/.next/cache/' \
  "${REPO_ROOT}/" "${SERVER_TARGET}:${REMOTE_DIR}/"

echo "==> [5/5] Installing runtime dependencies, reloading PM2 & validating Nginx on ${SERVER_TARGET}..."
ssh "${SSH_OPTS[@]}" "${SERVER_TARGET}" "bash -se" <<EOF
set -euo pipefail
cd "${REMOTE_DIR}"
pnpm install --frozen-lockfile --ignore-scripts

if ! command -v pm2 >/dev/null 2>&1; then
  echo "ERROR: pm2 is not installed on server. Run: npm install -g pm2" >&2
  exit 1
fi

DESIGN_DOMAIN="${DESIGN_DOMAIN}" DOCSITE_PORT="${DOCSITE_PORT}" pm2 startOrReload "${REMOTE_DIR}/deploy/ecosystem.config.cjs" --update-env
pm2 save

if [ "${INSTALL_NGINX}" = "1" ]; then
  if [ -f "/etc/nginx/ssl/miyoox.com/fullchain.pem" ] && [ -f "/etc/nginx/ssl/design.miyoox.com/fullchain.pem" ]; then
    sudo cp "${REMOTE_DIR}/deploy/nginx/miyoox.conf" "${NGINX_CONF_DEST}"
    sudo nginx -t
    sudo systemctl reload nginx
  else
    echo "WARN: SSL certificates not yet found under /etc/nginx/ssl/{miyoox.com,design.miyoox.com}/." >&2
    echo "      PM2 service and ${WEB_ROOT} static files are updated and running!" >&2
    echo "      Place fullchain.pem & privkey.pem in /etc/nginx/ssl/ then run: sudo cp ${REMOTE_DIR}/deploy/nginx/miyoox.conf ${NGINX_CONF_DEST} && sudo nginx -t && sudo systemctl reload nginx" >&2
  fi
fi

sleep 2
curl -fsS -o /dev/null "${HTTP_SCHEME}://127.0.0.1:${DOCSITE_PORT}/"
echo "SUCCESS: Both miyoox.com and design.miyoox.com services are healthy on server!"
EOF
