#!/usr/bin/env bash
# Native build on Arch Linux into deps/build-arch and build-arch.
# Arch packages: see hypr/README.md
#   ./hypr/build.sh          dependencies + app
#   ./hypr/build.sh app      app only
set -euo pipefail
ROOT=$(cd "$(dirname "$0")/.." && pwd)
cd "$ROOT"
export CMAKE_BUILD_PARALLEL_LEVEL=${CMAKE_BUILD_PARALLEL_LEVEL:-12}

if [ "${1:-all}" = all ]; then
    cmake -S deps -B deps/build-arch -G Ninja -DCMAKE_BUILD_TYPE=Release \
        -DCMAKE_POLICY_VERSION_MINIMUM=3.5 -DDEP_WX_GTK3=ON
    cmake --build deps/build-arch
fi

cmake -S . -B build-arch -G Ninja -DCMAKE_BUILD_TYPE=Release \
    -DCMAKE_PREFIX_PATH="$ROOT/deps/build-arch/destdir/usr/local" \
    -DCMAKE_POLICY_VERSION_MINIMUM=3.5 -DSLIC3R_STATIC=1 -DSLIC3R_GTK=3 \
    -DBBL_RELEASE_TO_PUBLIC=1 -DBBL_INTERNAL_TESTING=0
cmake --build build-arch --target BambuStudio

# package: binary, bundled ffmpeg libs and resources in build-arch/package
(cd build-arch && chmod +x src/BuildLinuxImage.sh && ROOT="$ROOT" ./src/BuildLinuxImage.sh >/dev/null)
echo "Run: $ROOT/hypr/run.sh"
