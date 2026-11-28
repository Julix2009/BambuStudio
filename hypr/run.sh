#!/usr/bin/env bash
# Start the locally built Bambu Studio directly on the host, so it uses the
# host's GPU driver. Inside the rootless build container Mesa falls back to
# software rendering (llvmpipe), which makes the whole app slow.
# The startup animation runs inside the start page (resources/web/homepage3/js/hypr.js).
set -euo pipefail
ROOT=$(cd "$(dirname "$0")/.." && pwd)
export SSL_CERT_FILE=${SSL_CERT_FILE:-/etc/ssl/certs/ca-certificates.crt}
export BAMBU_HYPR_SPLASH=1
export BAMBU_HYPR_FAST_NET=1   # network plugin loads on a worker thread (GUI_App::hypr_start_network_async)
exec "$ROOT/build-arch/package/bambu-studio" "$@"
