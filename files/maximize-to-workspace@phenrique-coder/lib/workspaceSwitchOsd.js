const Clutter = imports.gi.Clutter;
const GLib = imports.gi.GLib;
const St = imports.gi.St;
const Main = imports.ui.main;

const OSD_FADE_IN_MS = 110;
const OSD_FADE_OUT_MS = 180;
const OSD_DISPLAY_DURATION_MS = 950;

var WorkspaceSwitchOsd = class WorkspaceSwitchOsd {
    constructor(uuid, settingsManager, translateFn) {
        this._uuid = uuid;
        this._settingsManager = settingsManager;
        this._ = translateFn || ((s) => s);

        this._container = null;
        this._titleLabel = null;
        this._counterLabel = null;
        this._dotsBox = null;
        this._hideTimerId = null;
    }

    _getWorkspaceName(index) {
        let name = '';
        try {
            name = Main.getWorkspaceName(index);
        } catch (e) {
            name = '';
        }

        if (!name || !name.trim()) {
            return `${this._('Workspace')} ${index + 1}`;
        }

        return name.trim();
    }

    _getActiveMonitor() {
        if (!Main.layoutManager) {
            return null;
        }

        return Main.layoutManager.currentMonitor || Main.layoutManager.primaryMonitor || null;
    }

    _ensureActor() {
        if (this._container || !Main.uiGroup) {
            return;
        }

        const container = new St.BoxLayout({
            name: 'mtw-workspace-switch-osd',
            style_class: 'osd-window info-osd workspace-switch-osd',
            important: true,
            vertical: true,
            reactive: false,
            visible: false,
            style: 'margin-bottom: 0; padding: 14px 28px 6px 28px; spacing: 4px;'
        });

        const headerRow = new St.BoxLayout({
            vertical: false,
            reactive: false,
            x_align: Clutter.ActorAlign.CENTER,
            style: 'spacing: 10px;'
        });

        this._titleLabel = new St.Label({
            text: '',
            y_align: Clutter.ActorAlign.CENTER,
            style: 'font-size: 1.15em; font-weight: bold;'
        });

        this._counterLabel = new St.Label({
            text: '',
            y_align: Clutter.ActorAlign.CENTER,
            opacity: 190,
            style: 'font-size: 0.9em; font-weight: normal;'
        });

        headerRow.add_child(this._titleLabel);
        headerRow.add_child(this._counterLabel);
        container.add_child(headerRow);

        this._dotsBox = new St.BoxLayout({
            style_class: 'workspace-switch-osd-indicator-box',
            vertical: false,
            reactive: false,
            x_align: Clutter.ActorAlign.CENTER
        });
        container.add_child(this._dotsBox);

        Main.uiGroup.add_child(container);
        this._container = container;
    }

    _updateContent(workspaceIndex, totalWorkspaces) {
        if (!this._container || !this._titleLabel || !this._counterLabel || !this._dotsBox) {
            return;
        }

        const safeTotal = Math.max(1, Number(totalWorkspaces) || 1);
        const safeIndex = Math.max(0, Math.min(safeTotal - 1, Number(workspaceIndex) || 0));

        this._titleLabel.set_text(this._getWorkspaceName(safeIndex));
        this._counterLabel.set_text(`(${safeIndex + 1}/${safeTotal})`);

        this._dotsBox.destroy_all_children();
        for (let i = 0; i < safeTotal; i++) {
            const dot = new St.Bin({
                style_class: 'workspace-switch-osd-indicator',
                reactive: false
            });
            if (i === safeIndex) {
                dot.add_style_pseudo_class('active');
            }
            this._dotsBox.add_child(dot);
        }
    }

    _applyThemeFallbackIfNeeded() {
        if (!this._container) {
            return;
        }

        const baseStyle = 'margin-bottom: 0; padding: 14px 28px 6px 28px; spacing: 4px;';
        try {
            this._container.set_style(baseStyle);
            const themeNode = this._container.get_theme_node();
            const bgColor = themeNode ? themeNode.get_background_color() : null;
            if (!bgColor || bgColor.alpha === 0) {
                this._container.set_style(
                    baseStyle +
                    ' background-color: rgba(24, 26, 32, 0.92);' +
                    ' color: #ffffff;' +
                    ' border: 1px solid rgba(255, 255, 255, 0.16);' +
                    ' border-radius: 16px;'
                );
            }
        } catch (e) {}
    }

    _positionActor() {
        if (!this._container) {
            return;
        }

        const monitor = this._getActiveMonitor();
        if (!monitor) {
            return;
        }

        const [, natWidth] = this._container.get_preferred_width(-1);
        const [, natHeight] = this._container.get_preferred_height(natWidth);

        const width = Math.max(1, Math.round(natWidth));
        const height = Math.max(1, Math.round(natHeight));

        const x = monitor.x + Math.round((monitor.width - width) / 2);
        const y = monitor.y + Math.round((monitor.height - height) / 2);

        this._container.set_position(x, y);
    }

    _clearHideTimer() {
        if (this._hideTimerId) {
            GLib.source_remove(this._hideTimerId);
            this._hideTimerId = null;
        }
    }

    show(workspaceIndex, totalWorkspaces) {
        if (!this._settingsManager || !this._settingsManager.showWorkspaceSwitchOsd) {
            return;
        }

        this._ensureActor();
        if (!this._container) {
            return;
        }

        this._clearHideTimer();
        this._updateContent(workspaceIndex, totalWorkspaces);

        try {
            if (typeof this._container.remove_all_transitions === 'function') {
                this._container.remove_all_transitions();
            }
        } catch (e) {}

        try {
            if (Main.uiGroup) {
                Main.uiGroup.set_child_above_sibling(this._container, null);
            }
        } catch (e) {}

        const wasVisible = this._container.visible && this._container.opacity > 0;
        this._container.show();
        this._applyThemeFallbackIfNeeded();
        this._positionActor();

        if (!wasVisible) {
            this._container.opacity = 0;
            this._container.ease({
                opacity: 255,
                duration: OSD_FADE_IN_MS,
                mode: Clutter.AnimationMode.EASE_OUT_QUAD
            });
        } else {
            this._container.opacity = 255;
        }

        this._hideTimerId = GLib.timeout_add(GLib.PRIORITY_DEFAULT, OSD_DISPLAY_DURATION_MS, () => {
            this._hideTimerId = null;
            this._fadeOut();
            return GLib.SOURCE_REMOVE;
        });
    }

    _fadeOut() {
        if (!this._container) {
            return;
        }

        const actor = this._container;
        actor.ease({
            opacity: 0,
            duration: OSD_FADE_OUT_MS,
            mode: Clutter.AnimationMode.EASE_OUT_QUAD,
            onComplete: () => {
                if (this._container === actor) {
                    try {
                        actor.hide();
                    } catch (e) {}
                }
            }
        });
    }

    hideImmediate() {
        this._clearHideTimer();
        if (this._container) {
            try {
                if (typeof this._container.remove_all_transitions === 'function') {
                    this._container.remove_all_transitions();
                }
                this._container.opacity = 0;
                this._container.hide();
            } catch (e) {}
        }
    }

    destroy() {
        this._clearHideTimer();

        if (this._container) {
            try {
                if (typeof this._container.remove_all_transitions === 'function') {
                    this._container.remove_all_transitions();
                }
            } catch (e) {}

            try {
                const parent = this._container.get_parent();
                if (parent) {
                    parent.remove_child(this._container);
                }
            } catch (e) {}

            try {
                this._container.destroy();
            } catch (e) {}

            this._container = null;
        }

        this._titleLabel = null;
        this._counterLabel = null;
        this._dotsBox = null;
        this._settingsManager = null;
        this._ = null;
    }
};
