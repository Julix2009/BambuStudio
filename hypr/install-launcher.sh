#!/usr/bin/env bash
# Add "Bambu Studio (Hyprland)" to the application launcher of the current user.
set -euo pipefail
ROOT=$(cd "$(dirname "$0")/.." && pwd)
APPS=${XDG_DATA_HOME:-$HOME/.local/share}/applications
mkdir -p "$APPS"
cat > "$APPS/bambu-studio-hypr.desktop" <<DESKTOP
[Desktop Entry]
Type=Application
Name=Bambu Studio (Hyprland)
Comment=Native Wayland build of Bambu Studio
Exec="$ROOT/hypr/run.sh" %F
Icon=$ROOT/resources/images/BambuStudio_192px.png
Categories=Graphics;3DGraphics;
MimeType=model/stl;model/3mf;application/vnd.ms-3mfdocument;
StartupWMClass=bambu-studio
Terminal=false
DESKTOP
echo "installed: $APPS/bambu-studio-hypr.desktop"
