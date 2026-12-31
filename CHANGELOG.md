# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.6.1] - 2026-12-31

### Fixed
- **Wayland compositor crash (`META_IS_WAYLAND_XDG_POPUP` / `SIGSEGV`) during workspace removal:** Prevented `Main._removeWorkspace()` from ever being invoked synchronously on the currently active workspace or in synchronous batch loops, eliminating Muffin `meta_workspace_activate_internal` crashes when closing/unmaximizing apps with transient Wayland popups.
- **Serialized empty-workspace cleanup and extension-workspace tracking:** Replaced concurrent cleanup timers in `WindowTracker` with a single debounced timer (250 ms on Wayland, 90 ms on X11), stopped retaining unmanaged `Meta.Window` references across timer closures, separated return-workspace activation from workspace removal, and restricted automatic removal to workspaces created by the extension.
- **Safe manual workspace removal in panel and Overview:** Closed active tray menus and hid tooltips before removing workspaces from the panel switcher, switched away from active workspaces before deferred removal in both `PanelIndicatorManager` and `OverviewWorkspaceBar`, and added defensive compositor-actor guards in Overview workspace previews.

## [1.6.0] - 2026-12-28

### Added
- **Theme-aware workspace switch OSD (`showWorkspaceSwitchOsd`):** Displays a centered, non-blocking on-screen indicator showing the active workspace name, position counter (`current/total`), and workspace dots styled with native Cinnamon theme classes (`workspace-switch-osd`) whenever switching workspaces via `Super + Scroll` or keyboard shortcuts.
- **Configurable `Super + Tab` workspace switching shortcuts (`switchWorkspaceShortcut`, `switchWorkspacePrevShortcut`):** Cycle forward (`Super+Tab` by default) or backward (`Shift+Super+Tab` by default) through workspaces from the keyboard, with full customization or disable support in extension settings.

## [1.5.0] - 2026-12-25

### Added
- **Full native Wayland session support (`Meta.is_wayland_compositor()`):** All mouse, keyboard, touchpad, panel, and window-tracking features now work natively on Wayland without spawning `x11InputHelper.py`.
- **Native Wayland double-tap `Super` (`enableDoubleTapSuper`):** Hooks bare `Super_L` / `Super_R` bindings across standard Cinnamon menu applets (`menu@cinnamon.org`, `Cinnamenu@json`, custom bindings) with automatic fallback hotkeys when unbound, closing open popup menus cleanly via `global.menuStack` and opening Window Overview.
- **Native Wayland `Super + Scroll` workspace switching (`enableSuperScrollWorkspace`):** Uses an on-demand transparent compositor scroll shield activated via `Meta.Backend` device tracking while `Super` is held (zero idle CPU polling), supporting both discrete mouse wheels and smooth touchpad scrolling without leaking scroll events to Wayland or XWayland windows underneath.
- **Wayland application ID blacklist matching (`appBlacklist`):** Matches `xdg_toplevel` / reverse-DNS Wayland app IDs (`org.mozilla.firefox` ↔ `firefox`), `gtk_application_id`, `sandboxed_app_id`, and `.desktop` IDs alongside `WM_CLASS`.

### Fixed
- **Smooth scrolling on Wayland panel workspace switcher:** Added `Clutter.ScrollDirection.SMOOTH` delta accumulation and cooldown handling to the panel workspace indicator.
- **Wayland async window startup detection:** Connected `Meta.Window` `shown` and `notify::wm-class` signals so Wayland apps launching already maximized or fullscreen are reliably detected once mapped.
- **Popup menu closing with third-party menu applets:** Updated `_closeActivePanelMenus()` to close all active menus in `global.menuStack` (fixing `Cinnamenu@json` and custom panel applets on both Wayland and X11).
- **Two-stage gestures with desktop animations disabled:** Added clean non-animated fallback in `TwoStageGestureManager` when `Main.animations_enabled` is false and fixed Expo-to-Overview gesture cancellation recovery.
- **Hot-reloading `lib/*.js` modules via `ReloadXlet`:** Explicitly clear GJS sub-importer cache (`clearCache`) in `extension.js` so `ReloadXlet` applies `lib/*.js` updates live inside an active Wayland or X11 session without restarting Cinnamon.

## [1.4.0] - 2026-12-21

### Added
- **Panel workspace switcher (`showWorkspacesInPanel`):** Optional compact workspace selector (`1`, `2`, `3`...) in the Cinnamon panel with active highlight, tooltips, single-click switching, middle-click removal (respecting Muffin dynamic workspaces), and mouse wheel scrolling.
- **System tray icon with quick menu (`showTrayIcon`):** Optional extension icon in the panel tray opening a quick menu to switch/add workspaces, open Window Overview or All Workspaces (Expo), and jump directly to extension Settings.

## [1.3.0] - 2026-12-20

### Added
- **Super + Mouse Scroll workspace switching (`enableSuperScrollWorkspace`):** Hold the `Super` key and scroll the mouse wheel anywhere on the screen to switch workspaces without leaking scroll events to the window underneath, powered by a lightweight X11 passive-grab helper (`lib/x11InputHelper.py`).
- **Double-tap Super to open Window Overview (`enableDoubleTapSuper`, `doubleTapSuperInterval`):** Tap `Super` twice quickly (configurable 200–950 ms, default 450 ms) to open Window Overview showing active windows, automatically closing any menu opened on the first tap.
- **Mouse scroll workspace switching inside Window Overview (`enableOverviewScrollWorkspace`):** Scroll the mouse wheel (or smooth-scroll) while Window Overview is open to navigate smoothly between workspaces without leaving Overview.
- **Scroll direction & wrap-around options (`invertScrollDirection`, `wrapAroundWorkspaceScroll`):** Customize scroll direction and optionally wrap from the last workspace back to the first (and vice versa).
- **Optional keyboard shortcut for 2-stage overview cycling (`toggleOverviewStageShortcut`):** Cycle Desktop → Window Overview → All Workspaces (Expo) → Desktop from the keyboard.
- **Extra mouse actions on the Overview workspace bar:** Right-click a workspace thumbnail to preview/switch to it while keeping Window Overview open; middle-click a removable workspace thumbnail to close it.

## [1.2.0] - 2026-12-20

### Added
- **Multi-language support (11 new translations):** Added full gettext catalogs (`po/*.po`) for Spanish (`es`), French (`fr`), German (`de`), Italian (`it`), Russian (`ru`), Simplified Chinese (`zh_CN`), Japanese (`ja`), Dutch (`nl`), Polish (`pl`), Ukrainian (`uk`), and European Portuguese (`pt_PT`), in addition to English (default) and Brazilian Portuguese (`pt_BR`).

## [1.1.0] - 2026-12-20

### Added
- **Drag & Drop windows in Window Overview:** Drag any window clone onto a workspace preview thumbnail in the top bar (or onto `+` to create a new workspace and move it there), with drop-target highlighting and instant removal of the dragged clone from the source workspace.
- **Settings gear icon button in Overview bar:** Compact gear icon button on the right side of the Overview workspace bar to open extension settings directly.
- **Configurable `+` workspace focus (`switchToNewWorkspaceOnAdd`):** Option in **Overview and Gestures** (disabled by default) to keep focus in the current workspace/Overview or switch immediately when creating a new workspace via `+`.

## [1.0.0] - 2026-12-19

### Added
- Initial release of **Maximize to Workspace** (`maximize-to-workspace@phenrique-coder`) for Cinnamon 5.4 – 6.8.
- Automatic movement of fully maximized windows (ignoring side/corner tiling) to a dedicated workspace when other eligible windows are present.
- Configurable target workspace strategy (`reuse-empty` or `always-new`).
- Bidirectional integration toggle for native Muffin dynamic workspaces (`org.cinnamon.muffin dynamic-workspaces`).
- Automatic return to original workspace on unmaximize, focus restoration on window close, and automatic removal of empty workspaces (always keeping at least 1 workspace).
- Optional fullscreen window handling (`handleFullscreen`) with smooth maximized ↔ fullscreen transitions.
- Multi-monitor controls (`primaryMonitorOnly`) with per-monitor occupancy check and Muffin `workspaces-only-on-primary` support.
- Configurable minimized window counting (`countMinimizedWindows`).
- Two-stage 3-finger touchpad swipe (`enableTwoStageSwipe`): swipe up once for Window Overview (`Scale`), swipe up a second time for All Workspaces (`Expo`); swipe down steps back one stage at a time (`Expo` → `Overview` → `Desktop`).
- Clickable workspace bar at the top of Window Overview (`showWorkspaceBarInOverview`) with workspace buttons, `+` button, and **All Workspaces** (`Expo`) button.
- Bidirectional toggle for showing windows from all workspaces in Alt+Tab (`altTabAllWorkspaces` ↔ `org.cinnamon alttab-switcher-show-all-workspaces`).
- Native Cinnamon `list` widget for case-insensitive `WM_CLASS` application blacklist.
- Full Portuguese (Brazil) translation (`po/pt_BR.po`), `install.sh`, `package.sh`, and GitHub Actions CI/Release workflows.
