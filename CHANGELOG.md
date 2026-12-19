# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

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
