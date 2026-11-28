# Hyprland fork of Bambu Studio

Branch `hyprland`, based on upstream `v02.09.02.62` (2.9.2). Built and run
natively on Arch Linux, native Wayland with GPU rendering.

## Build and run

    sudo pacman -S --needed base-devel cmake ninja git gtk3 webkit2gtk-4.1 \
        gstreamer gst-plugins-base gst-plugins-good gst-plugins-bad gst-libav \
        libsecret libsoup3 wayland wayland-protocols mesa glu eglexternalplatform \
        extra-cmake-modules nasm yasm texinfo
    ./hypr/build.sh            # about 1 h the first time
    ./hypr/run.sh              # or "Bambu Studio (Hyprland)" in the launcher
    ./hypr/install-launcher.sh # adds the launcher entry

The app needs an English locale (en_US.UTF-8 / en_GB.UTF-8 in /etc/locale.gen).

## Changes

Wayland and GPU
- Native Wayland instead of forced XWayland, wxWidgets and GLEW built with EGL
- `deps/wxWidgets/0002-wayland-fixes.patch`: GL subsurface follows its widget,
  popup menus are placed correctly, the GL surface is presented opaque
- GL is only initialized with the app's own context current. GTK/WebKit leave
  their EGL context current on the GUI thread, so the shaders used to end up
  in a foreign context and the 3D view stayed empty
- Web views start black instead of flashing white
- Build fixes for Arch: Boost.Locale with CMake 4.5, OSMesa optional

Look
- Black theme with Bambu green, also in the 3D view and the top bars
- Start page: hero with greeting and live printer values (`HyprStatus.cpp`,
  `resources/web/homepage3/{css/hypr.css,js/hypr.js}`)
- Startup animation inside the window (start page), plays once per start

Usability
- Fan control dialog: Close button and Escape (no title bar on Hyprland)
- Minimum window size fits half of a 4K screen at scale 2

Debugging: `BAMBU_PLAIN_LOG=1 ./hypr/run.sh` writes readable logs to
`~/.config/BambuStudio/log`.

## Updating from upstream

    ./hypr/update.sh   # rebases onto the newest release and rebuilds

## Design

`hypr/design/mockup.html` is the clickable design draft the app follows.
