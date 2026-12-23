#!/usr/bin/env bash
# One-click deploy: build + direct-upload to Cloudflare Pages project xtcer.
# Usage: ./deploy.sh ["commit message"]
set -euo pipefail
cd "$(dirname "$0")"
export NODE_OPTIONS="${NODE_OPTIONS:---max-old-space-size=2048}"
[ -d node_modules ] || npm ci --no-audit --no-fund
npm run build
PYLIBS="${XDG_CACHE_HOME:-$HOME/.cache}/xtcer-deploy-pylibs"
if ! PYTHONPATH="$PYLIBS" python3 -c "import blake3" 2>/dev/null; then
  pip install -q --target "$PYLIBS" blake3
fi
PYTHONPATH="$PYLIBS" python3 scripts/deploy-pages.py --branch main --message "${1:-}"
