#!/usr/bin/env bash
# Copyright (c) MiYoo.
#
# One-command domestic server build & deployment script for miyoo-cloud (Caddy + systemd + /srv/):
#   - miyoox.com        (static portal from apps/miyoox-home/dist -> /srv/miyoox-home)
#   - design.miyoox.com (Next.js docsite via systemd on 127.0.0.1:3100 behind Caddy)

set -euo pipefail

REPO_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
WEB_ROOT="${WEB_ROOT:-/srv/miyoox-home}"
CADDY_SITES_DIR="${CADDY_SITES_DIR:-/etc/caddy/sites.d}"
SYSTEMD_UNIT_NAME="${SYSTEMD_UNIT_NAME:-miyoo-docsite.service}"
DESIGN_DOMAIN="${DESIGN_DOMAIN:-design.miyoox.com}"
DOCSITE_PORT="${DOCSITE_PORT:-3100}"
INSTALL_CADDY="${INSTALL_CADDY:-1}"

cd "${REPO_ROOT}"

echo "==> [1/5] Installing workspace dependencies..."
pnpm install --frozen-lockfile

echo "==> [2/5] Building workspace packages & miyoox.com static portal (@miyoo/miyoox-home)..."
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
if [ ! -f "apps/miyoox-home/dist/brand/manifest.json" ]; then
  echo "ERROR: apps/miyoox-home/dist/brand/manifest.json missing!" >&2
  exit 1
fi

echo "==> [3/5] Cleaning stale .next/dev (preserving .next/cache) & building ${DESIGN_DOMAIN} docsite (@astryxdesign/docsite)..."
rm -rf apps/docsite/.next/dev
NODE_OPTIONS="${NODE_OPTIONS:---max-old-space-size=4096}" NEXT_PUBLIC_SITE_URL="https://${DESIGN_DOMAIN}" pnpm miyoo:site:build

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

echo "==> [4/5] Syncing miyoox.com static bundle to ${WEB_ROOT} and restarting ${SYSTEMD_UNIT_NAME}..."
sudo mkdir -p "${WEB_ROOT}"
sudo rsync -a --delete "${REPO_ROOT}/apps/miyoox-home/dist/" "${WEB_ROOT}/"

sudo cp "${REPO_ROOT}/deploy/systemd/miyoo-docsite.service" "/etc/systemd/system/${SYSTEMD_UNIT_NAME}"
sudo systemctl daemon-reload
sudo systemctl enable "${SYSTEMD_UNIT_NAME}"
sudo systemctl restart "${SYSTEMD_UNIT_NAME}"

echo "==> [5/5] Validating and reloading Caddy..."
if [ "${INSTALL_CADDY}" = "1" ]; then
  sudo mkdir -p "${CADDY_SITES_DIR}"
  sudo cp "${REPO_ROOT}/deploy/caddy/05-home.caddy" "${CADDY_SITES_DIR}/05-home.caddy"
  sudo cp "${REPO_ROOT}/deploy/caddy/15-design.caddy" "${CADDY_SITES_DIR}/15-design.caddy"
  sudo caddy validate --config /etc/caddy/Caddyfile
  sudo systemctl reload caddy
fi

echo "==> Verifying loopback health on 127.0.0.1:${DOCSITE_PORT}..."
healthy=0
for _ in $(seq 1 20); do
  if curl -fsS -o /dev/null "http://127.0.0.1:${DOCSITE_PORT}/"; then
    healthy=1
    break
  fi
  sleep 1
done

if [ "${healthy}" != "1" ]; then
  echo "ERROR: ${SYSTEMD_UNIT_NAME} failed health check on http://127.0.0.1:${DOCSITE_PORT}/" >&2
  sudo journalctl -u "${SYSTEMD_UNIT_NAME}" -n 40 --no-pager >&2 || true
  exit 1
fi

echo "SUCCESS: miyoox.com (${WEB_ROOT}) and ${DESIGN_DOMAIN} (127.0.0.1:${DOCSITE_PORT}) are live."
