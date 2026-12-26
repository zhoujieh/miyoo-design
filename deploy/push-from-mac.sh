#!/usr/bin/env bash
# Copyright (c) MiYoo.
#
# Build locally on macOS and deploy via SSH/rsync to miyoo-cloud (Caddy + systemd + /srv/).
# Supports independent fast-lane deployment for miyoox.com (--only home), independent
# docsite deployment for design.miyoox.com (--only design), or full dual-site deployment (--only all).
# Avoids GitHub/npm network bottlenecks in mainland China and avoids small-VM OOM during builds.

set -euo pipefail

usage() {
  cat <<'EOF'
Usage:
  ./deploy/push-from-mac.sh [--only <home|design|all>] [ssh-alias-or-user@host]
  ./deploy/push-from-mac.sh [ssh-alias-or-user@host] [--only <home|design|all>]

Targets (--only / DEPLOY_TARGET, default: all):
  home    Fast lane (~10s): build & sync miyoox.com (/srv/miyoox-home) + 05-home.caddy only.
          Never touches /srv/miyoo-design and never restarts miyoo-docsite.service.
  design  Independent docsite release: clean stale .next/dev (keeping .next/cache), build & sync
          design.miyoox.com (/srv/miyoo-design), restart miyoo-docsite.service + 15-design.caddy.
  all     Full dual-site release: sequentially deploy home and design with full smoke checks.

Options:
  --only <target>   Deployment target: home | design | all (overrides DEPLOY_TARGET)
  --only=<target>   Same as --only <target>
  -h, --help        Show this help message and exit

Default SSH target:
  miyoo-cloud

Optional env vars:
  DEPLOY_TARGET=all
  SSH_PORT=
  REMOTE_DIR=/srv/miyoo-design
  WEB_ROOT=/srv/miyoox-home
  CADDY_SITES_DIR=/etc/caddy/sites.d
  SYSTEMD_UNIT_NAME=miyoo-docsite.service
  HOME_DOMAIN=miyoox.com
  DESIGN_DOMAIN=design.miyoox.com
  DOCSITE_PORT=3100
  INSTALL_CADDY=1
  SKIP_LOCAL_BUILD=0

Examples:
  pnpm deploy:home
  pnpm deploy:design
  pnpm deploy:all
  ./deploy/push-from-mac.sh --only home miyoo-cloud
  ./deploy/push-from-mac.sh miyoo-cloud --only design
  ./deploy/push-from-mac.sh ubuntu@43.138.152.12
EOF
}

DEPLOY_TARGET="${DEPLOY_TARGET:-all}"
SERVER_TARGET=""

while [ $# -gt 0 ]; do
  case "$1" in
    -h|--help)
      usage
      exit 0
      ;;
    --only)
      if [ $# -lt 2 ]; then
        echo "ERROR: --only requires a value: home | design | all" >&2
        usage >&2
        exit 1
      fi
      DEPLOY_TARGET="$2"
      shift 2
      ;;
    --only=*)
      DEPLOY_TARGET="${1#--only=}"
      shift
      ;;
    -*)
      echo "ERROR: Unknown option: $1" >&2
      usage >&2
      exit 1
      ;;
    *)
      if [ -n "${SERVER_TARGET}" ]; then
        echo "ERROR: Unexpected extra positional argument: $1" >&2
        usage >&2
        exit 1
      fi
      SERVER_TARGET="$1"
      shift
      ;;
  esac
done

case "${DEPLOY_TARGET}" in
  home|design|all)
    ;;
  *)
    echo "ERROR: Invalid deployment target '${DEPLOY_TARGET}'. Expected: home | design | all" >&2
    usage >&2
    exit 1
    ;;
esac

SERVER_TARGET="${SERVER_TARGET:-miyoo-cloud}"
SSH_PORT="${SSH_PORT:-}"
REMOTE_DIR="${REMOTE_DIR:-/srv/miyoo-design}"
WEB_ROOT="${WEB_ROOT:-/srv/miyoox-home}"
CADDY_SITES_DIR="${CADDY_SITES_DIR:-/etc/caddy/sites.d}"
SYSTEMD_UNIT_NAME="${SYSTEMD_UNIT_NAME:-miyoo-docsite.service}"
HOME_DOMAIN="${HOME_DOMAIN:-miyoox.com}"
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

assert_home_bundle() {
  if [ ! -f "apps/miyoox-home/dist/index.html" ]; then
    echo "ERROR: apps/miyoox-home/dist/index.html missing!" >&2
    exit 1
  fi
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
  echo "  [OK] ${HOME_DOMAIN} bundle assertions passed (dual filing + mps-beian.png + brand/manifest.json)."
}

assert_design_bundle() {
  if [ ! -d "apps/docsite/.next" ]; then
    echo "ERROR: apps/docsite/.next missing!" >&2
    exit 1
  fi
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
  echo "  [OK] ${DESIGN_DOMAIN} bundle assertions passed (dual filing + mps-beian.png)."
}

build_home_fast() {
  echo "==> [home] Building ${HOME_DOMAIN} static portal..."
  if [ ! -d "node_modules" ] || [ ! -d "apps/miyoox-home/node_modules" ]; then
    echo "  -> node_modules missing, running pnpm install --frozen-lockfile..."
    pnpm install --frozen-lockfile
  fi

  local need_prereq_build=0
  if [ ! -f "packages/build/dist/vite.mjs" ]; then
    echo "  -> packages/build/dist missing, building @astryxdesign/build..."
    pnpm --filter @astryxdesign/build build
  fi
  if [ ! -d "packages/themes/neutral/dist" ]; then
    echo "  -> packages/themes/neutral/dist missing, building @astryxdesign/theme-neutral..."
    pnpm --filter @astryxdesign/theme-neutral build
  fi
  if [ ! -f "packages/core/dist/index.js" ] || [ ! -f "packages/miyoo-design/dist/index.js" ]; then
    need_prereq_build=1
  fi

  if [ "${need_prereq_build}" = "1" ]; then
    echo "  -> @astryxdesign/core/dist or packages/miyoo-design/dist missing, running pnpm miyoo:home:build..."
    pnpm miyoo:home:build
  else
    pnpm --filter @miyoo/miyoox-home build
  fi
}

build_design() {
  local run_workspace_build="${1:-1}"
  if [ "${run_workspace_build}" = "1" ]; then
    echo "==> [design] Ensuring workspace dependencies & building workspace packages..."
    pnpm install --frozen-lockfile
    pnpm miyoo:build
  fi

  echo "==> [design] Cleaning stale apps/docsite/.next/dev (preserving .next/cache)..."
  rm -rf apps/docsite/.next/dev

  echo "==> [design] Building ${DESIGN_DOMAIN} docsite locally on macOS..."
  NEXT_PUBLIC_SITE_URL="https://${DESIGN_DOMAIN}" pnpm miyoo:site:build
}

deploy_home() {
  echo "==> [home] Uploading ${HOME_DOMAIN} static bundle to ${SERVER_TARGET}:${WEB_ROOT}..."
  ssh ${SSH_OPTS[@]+"${SSH_OPTS[@]}"} "${SERVER_TARGET}" "sudo mkdir -p '${WEB_ROOT}'"
  rsync -az --delete -e "${RSYNC_SSH}" "${REPO_ROOT}/apps/miyoox-home/dist/" "${SERVER_TARGET}:/tmp/miyoox-home-dist/"
  ssh ${SSH_OPTS[@]+"${SSH_OPTS[@]}"} "${SERVER_TARGET}" "sudo rsync -a --delete /tmp/miyoox-home-dist/ '${WEB_ROOT}/' && rm -rf /tmp/miyoox-home-dist"

  if [ "${INSTALL_CADDY}" = "1" ]; then
    echo "==> [home] Updating 05-home.caddy & reloading Caddy (without touching ${REMOTE_DIR} or ${SYSTEMD_UNIT_NAME})..."
    rsync -az -e "${RSYNC_SSH}" "${REPO_ROOT}/deploy/caddy/05-home.caddy" "${SERVER_TARGET}:/tmp/05-home.caddy"
    ssh ${SSH_OPTS[@]+"${SSH_OPTS[@]}"} "${SERVER_TARGET}" "bash -se" <<EOF
set -euo pipefail
sudo mkdir -p "${CADDY_SITES_DIR}"
sudo cp /tmp/05-home.caddy "${CADDY_SITES_DIR}/05-home.caddy"
rm -f /tmp/05-home.caddy
sudo caddy validate --config /etc/caddy/Caddyfile
sudo systemctl reload caddy
EOF
  fi
}

deploy_design() {
  echo "==> [design] Syncing prebuilt ${DESIGN_DOMAIN} docsite & deploy configs to ${SERVER_TARGET}:${REMOTE_DIR}..."
  ssh ${SSH_OPTS[@]+"${SSH_OPTS[@]}"} "${SERVER_TARGET}" "sudo mkdir -p '${REMOTE_DIR}' && sudo chown -R \$(whoami) '${REMOTE_DIR}'"
  rsync -az --delete \
    -e "${RSYNC_SSH}" \
    --exclude '.git/' \
    --exclude '.pnpm-store/' \
    --exclude 'node_modules/' \
    --exclude 'apps/*/node_modules/' \
    --exclude 'packages/*/node_modules/' \
    --exclude 'apps/docsite/.next/cache/' \
    --exclude 'apps/docsite/.next/dev/' \
    --exclude 'artifacts/' \
    --exclude 'test-results/' \
    --exclude 'playwright-report/' \
    "${REPO_ROOT}/" "${SERVER_TARGET}:${REMOTE_DIR}/"

  echo "==> [design] Installing runtime deps, restarting ${SYSTEMD_UNIT_NAME} & reloading 15-design.caddy on ${SERVER_TARGET}..."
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
echo "  [OK] Loopback health check passed on http://127.0.0.1:${DOCSITE_PORT}/"
EOF
}

smoke_check_status() {
  local url="$1"
  local expected_code="$2"
  local expected_location="${3:-}"
  local attempt code location=""

  for attempt in 1 2 3 4 5; do
    if [ -n "${expected_location}" ]; then
      local result
      result="$(curl -sS --max-time 15 -o /dev/null -w '%{http_code} %{redirect_url}' "${url}" || true)"
      code="${result%% *}"
      location="${result#* }"
      if [ "${code}" = "${expected_code}" ] && [ "${location}" = "${expected_location}" ]; then
        echo "  [OK] ${url} -> ${code} (${location})"
        return 0
      fi
    else
      code="$(curl -sS --max-time 15 -o /dev/null -w '%{http_code}' "${url}" || true)"
      if [ "${code}" = "${expected_code}" ]; then
        echo "  [OK] ${url} -> ${code}"
        return 0
      fi
    fi
    if [ "${attempt}" -lt 5 ]; then
      sleep 1
    fi
  done

  if [ -n "${expected_location}" ]; then
    echo "ERROR: Smoke check failed for ${url}: expected HTTP ${expected_code} -> ${expected_location}, got ${code:-<none>} -> ${location:-<none>}" >&2
  else
    echo "ERROR: Smoke check failed for ${url}: expected HTTP ${expected_code}, got ${code:-<none>}" >&2
  fi
  return 1
}

smoke_test_home() {
  echo "==> [home] Running live HTTPS smoke checks for ${HOME_DOMAIN}..."
  smoke_check_status "https://${HOME_DOMAIN}/" "200"
  smoke_check_status "https://${HOME_DOMAIN}/brand" "200"
  smoke_check_status "https://${HOME_DOMAIN}/brand/manifest.json" "200"
  smoke_check_status "https://${HOME_DOMAIN}/mps-beian.png" "200"
}

smoke_test_design() {
  echo "==> [design] Running live HTTPS smoke checks for ${DESIGN_DOMAIN}..."
  smoke_check_status "https://${DESIGN_DOMAIN}/" "200"
  smoke_check_status "https://${DESIGN_DOMAIN}/brand" "301" "https://${HOME_DOMAIN}/brand"
  smoke_check_status "https://${DESIGN_DOMAIN}/brand/stickers/logo-buddy-03-focus.webp" "200"
}

echo "==> Deployment mode: --only ${DEPLOY_TARGET} (target host: ${SERVER_TARGET})"

case "${DEPLOY_TARGET}" in
  home)
    if [ "${SKIP_LOCAL_BUILD}" != "1" ]; then
      build_home_fast
    else
      echo "==> [home] SKIP_LOCAL_BUILD=1, skipping local build."
    fi
    assert_home_bundle
    deploy_home
    smoke_test_home
    echo "SUCCESS: ${HOME_DOMAIN} (${WEB_ROOT}) deployed and verified!"
    ;;
  design)
    if [ "${SKIP_LOCAL_BUILD}" != "1" ]; then
      build_design 1
    else
      echo "==> [design] SKIP_LOCAL_BUILD=1, skipping local build."
    fi
    assert_design_bundle
    deploy_design
    smoke_test_design
    echo "SUCCESS: ${DESIGN_DOMAIN} (127.0.0.1:${DOCSITE_PORT}) deployed and verified!"
    ;;
  all)
    if [ "${SKIP_LOCAL_BUILD}" != "1" ]; then
      echo "==> [all] Ensuring local workspace dependencies & building workspace packages..."
      pnpm install --frozen-lockfile
      pnpm miyoo:build
      echo "==> [all] Building ${HOME_DOMAIN} static portal..."
      pnpm --filter @miyoo/miyoox-home build
      assert_home_bundle
      build_design 0
      assert_design_bundle
    else
      echo "==> [all] SKIP_LOCAL_BUILD=1, skipping local builds."
      assert_home_bundle
      assert_design_bundle
    fi
    deploy_home
    deploy_design
    smoke_test_home
    smoke_test_design
    echo "SUCCESS: ${HOME_DOMAIN} (${WEB_ROOT}) and ${DESIGN_DOMAIN} (127.0.0.1:${DOCSITE_PORT}) are live and verified!"
    ;;
esac
