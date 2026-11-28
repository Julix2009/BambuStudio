#!/usr/bin/env bash
# Start the locally built Bambu Studio inside the build distrobox.
set -euo pipefail
ROOT=$(cd "$(dirname "$0")/.." && pwd)
exec distrobox enter bambu-build -- env SSL_CERT_FILE=/etc/ssl/certs/ca-certificates.crt \
    "$ROOT/build/package/AppRun" "$@"
