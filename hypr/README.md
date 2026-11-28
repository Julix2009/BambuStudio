# Hyprland fork of Bambu Studio

Branch `hyprland`, based on upstream `v02.09.02.62` (2.9.2).

## Changes

- Native Wayland instead of forced XWayland (`GDK_BACKEND=wayland,x11`)
- wxWidgets and the bundled GLEW built with EGL
- `deps/wxWidgets/0002-wayland-fixes.patch`: GL subsurface follows its widget
  (position, hide/show), popup menus are no longer clamped to global coordinates

Start: `./hypr/run.sh`

Fallback: `GDK_BACKEND=x11 ./hypr/run.sh`

## Build

    sudo pacman -S --needed podman distrobox
    ./hypr/build.sh

## Test status (2026-11-28)

Works: native Wayland, 3D view, picking, rotating, slicing, Preview, Home,
login, network plugin, printer connection (X2D), camera live view, Device page,
AMS dryness dialog, Filament Manager, Project, Calibration, File menu,
dropdowns, tooltips, scale 2 and scale 1 monitor.

Open:
- Fan control dialog (modal wxDialog) cannot be closed: no title bar on
  Hyprland, Escape does nothing. Workaround: close-window keybind
- Window narrower than its minimum width of 1000 px: empty strip next to the
  3D view, notifications cut off
- Untested: starting a print, controlling the printer, a clean build with the
  wxWidgets patch

## Next

1. Hyprland window rules for dialogs and popups
2. UI polish and theming
3. Startup time and 3D view smoothness (measure first)

## Updating from upstream

    git fetch upstream --tags
    git rebase <new-tag>
