#!/usr/bin/env bash
# Build inside an Ubuntu 24.04 distrobox (same base as upstream CI).
# Host requirement: sudo pacman -S --needed podman distrobox
#   ./hypr/build.sh          full build (deps + app)
#   ./hypr/build.sh app      rebuild the app only
set -euo pipefail

BOX=bambu-build
ROOT=$(cd "$(dirname "$0")/.." && pwd)

for tool in podman distrobox; do
    command -v "$tool" >/dev/null || { echo "missing: $tool (sudo pacman -S --needed podman distrobox)"; exit 1; }
done

case "${1:-all}" in
    all) flags=-dsir ;;
    app) flags=-sir ;;
    *) echo "usage: $0 [all|app]"; exit 1 ;;
esac

if ! podman container exists "$BOX"; then
    distrobox create --yes --name "$BOX" --image docker.io/library/ubuntu:24.04
fi

distrobox enter "$BOX" -- bash -euo pipefail -c '
    cd "$1"
    sudo ./BuildLinux.sh -u
    sudo apt-get install -y libwayland-dev wayland-protocols libegl1-mesa-dev \
        libgstreamer1.0-dev libgstreamer-plugins-base1.0-dev libsoup-3.0-dev
    ./BuildLinux.sh "$2"
' _ "$ROOT" "$flags"

echo "Run: $ROOT/hypr/run.sh"
