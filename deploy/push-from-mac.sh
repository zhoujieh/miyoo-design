#!/usr/bin/env bash
# Copyright (c) MiYoo.
#
# Build both sites locally on macOS and deploy via SSH/rsync to miyoo-cloud (Caddy + systemd + /srv/).
# Avoids GitHub/npm network bottlenecks in mainland China and avoids 2GB RAM OOM on small cloud VMs.
#
# Usage:
#   ./deploy/push-from-mac.sh [ssh-alias-or-user@host]
# Default target:
#   miyoo-cloud
# Optional env vars:
#   SSH_PORT=  REMOTE_DIR=/srv/miyoo-design  WEB_ROOT=/srv/miyoox-home
#   CADDY_SITES_DIR=/etc/caddy/sites.d  SYSTEMD_UNIT_NAME=miyoo-docsite.service
#   DESIGN_DOMAIN=design.miyoox.com  DOCSITE_PORT=3100  INSTALL_CADDY=1  SKIP_LOCAL_BUILD=0

set -euo pipefail

SERVER_TARGET="${1:-miyoo-cloud}"
SSH_PORT="${SSH_PORT:-}"
REMOTE_DIR="${REMOTE_DIR:-/srv/miyoo-design}"
WEB_ROOT="${WEB_ROOT:-/srv/miyoox-home}"
CADDY_SITES_DIR="${CADDY_SITES_DIR:-/etc/caddy/sites.d}"
SYSTEMD_UNIT_NAME="${SYSTEMD_UNIT_NAME:-miyoo-docsite.service}"
DESIGN_DOMAIN="${DESIGN_DOMAIN:-design.miyoox.com}"
DOCSITE_PORT="${DOCSITE_PORT:-3100}"
INSTALL_CADDY="${INSTALL_CADDY:-1}"
SKIP_LOCAL_BUILD="${SKIP_LOCAL_BUILD:-0}"

REPO_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
SSH_OPTS=()
RSYNC_SSH="ssh"
if [ -n "${SSH_PORT}" ]; then
  SSH_OPTS=(-p "${SSH_PORT}")
  RSYNC_SSH="ssh -p ${SSH_PORT}"
fi

cd "${REPO_ROOT}"

if [ "${SKIP_LOCAL_BUILD}" != "1" ]; then
  echo "==> [1/5] Ensuring local workspace dependencies & building miyoox.com static portal..."
  pnpm install --frozen-lockfile
  pnpm miyoo:build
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
  if [ ! -f "apps/miyoox-home/dist/mps-beian.png" ]; then
    echo "ERROR: apps/miyoox-home/dist/mps-beian.png missing!" >&2
    exit 1
  fi

  echo "==> [2/5] Building ${DESIGN_DOMAIN} docsite locally on macOS..."
  NEXT_PUBLIC_SITE_URL="https://${DESIGN_DOMAIN}" pnpm miyoo:site:build

  if [ ! -f "apps/docsite/public/images/mps-beian.png" ]; then
    echo "ERROR: apps/docsite/public/images/mps-beian.png missing!" >&2
    exit 1
  fi
  if ! grep -rq "湘ICP备2026024787号-2" apps/docsite/.next/; then
    echo "ERROR: ICP filing number missing from apps/docsite/.next!" >&2
    exit 1
  fi
  if ! grep -rq "43072602000277" apps/docsite/.next/; then
    echo "ERROR: Public Security filing number missing from apps/docsite/.next!" >&2
    exit 1
  fi
else
  echo "==> [1/5] SKIP_LOCAL_BUILD=1, skipping miyoox.com local build."
  echo "==> [2/5] SKIP_LOCAL_BUILD=1, skipping ${DESIGN_DOMAIN} local build."
fi

echo "==> [3/5] Uploading miyoox.com static bundle to ${SERVER_TARGET}:${WEB_ROOT}..."
ssh ${SSH_OPTS[@]+"${SSH_OPTS[@]}"} "${SERVER_TARGET}" "sudo mkdir -p '${WEB_ROOT}'"
rsync -az --delete -e "${RSYNC_SSH}" "${REPO_ROOT}/apps/miyoox-home/dist/" "${SERVER_TARGET}:/tmp/miyoox-home-dist/"
ssh ${SSH_OPTS[@]+"${SSH_OPTS[@]}"} "${SERVER_TARGET}" "sudo rsync -a --delete /tmp/miyoox-home-dist/ '${WEB_ROOT}/' && rm -rf /tmp/miyoox-home-dist"

echo "==> [4/5] Syncing prebuilt ${DESIGN_DOMAIN} docsite & deploy configs to ${SERVER_TARGET}:${REMOTE_DIR}..."
ssh ${SSH_OPTS[@]+"${SSH_OPTS[@]}"} "${SERVER_TARGET}" "sudo mkdir -p '${REMOTE_DIR}' && sudo chown -R \$(whoami) '${REMOTE_DIR}'"
rsync -az --delete \
  -e "${RSYNC_SSH}" \
  --exclude '.git/' \
  --exclude '.pnpm-store/' \
  --exclude 'node_modules/' \
  --exclude 'apps/*/node_modules/' \
  --exclude 'packages/*/node_modules/' \
  --exclude 'apps/docsite/.next/cache/' \
  --exclude 'artifacts/' \
  --exclude 'test-results/' \
  --exclude 'playwright-report/' \
  "${REPO_ROOT}/" "${SERVER_TARGET}:${REMOTE_DIR}/"

echo "==> [5/5] Installing runtime dependencies, restarting systemd & reloading Caddy on ${SERVER_TARGET}..."
ssh ${SSH_OPTS[@]+"${SSH_OPTS[@]}"} "${SERVER_TARGET}" "bash -se" <<EOF
set -euo pipefail
cd "${REMOTE_DIR}"

if ! command -v pnpm >/dev/null 2>&1; then
  echo "ERROR: pnpm is not installed on server." >&2
  exit 1
fi

pnpm install --prod --frozen-lockfile --ignore-scripts

sudo cp "${REMOTE_DIR}/deploy/systemd/miyoo-docsite.service" "/etc/systemd/system/${SYSTEMD_UNIT_NAME}"
sudo systemctl daemon-reload
sudo systemctl enable "${SYSTEMD_UNIT_NAME}"
sudo systemctl restart "${SYSTEMD_UNIT_NAME}"

if [ "${INSTALL_CADDY}" = "1" ]; then
  sudo mkdir -p "${CADDY_SITES_DIR}"
  sudo cp "${REMOTE_DIR}/deploy/caddy/05-home.caddy" "${CADDY_SITES_DIR}/05-home.caddy"
  sudo cp "${REMOTE_DIR}/deploy/caddy/15-design.caddy" "${CADDY_SITES_DIR}/15-design.caddy"
  sudo caddy validate --config /etc/caddy/Caddyfile
  sudo systemctl reload caddy
fi

healthy=0
for _ in \$(seq 1 20); do
  if curl -fsS -o /dev/null "http://127.0.0.1:${DOCSITE_PORT}/"; then
    healthy=1
    break
  fi
  sleep 1
done

if [ "\${healthy}" != "1" ]; then
  echo "ERROR: ${SYSTEMD_UNIT_NAME} failed health check on http://127.0.0.1:${DOCSITE_PORT}/" >&2
  sudo journalctl -u "${SYSTEMD_UNIT_NAME}" -n 40 --no-pager >&2 || true
  exit 1
fi

echo "SUCCESS: miyoox.com (${WEB_ROOT}) and ${DESIGN_DOMAIN} (127.0.0.1:${DOCSITE_PORT}) are healthy!"
EOF
