const GLib = imports.gi.GLib;

const INITIAL_WINDOW_DELAY_MS = 90;
const STATE_CHANGE_DEBOUNCE_MS = 60;
const UNMANAGED_CLEANUP_DELAY_MS = 60;

var WindowTracker = class WindowTracker {
    constructor(uuid, settingsManager, workspaceManager) {
        this._uuid = uuid;
        this._settingsManager = settingsManager;
        this._workspaceManager = workspaceManager;

        this._trackedWindows = new Map();
        this._cleanupTimers = new Set();
        this._windowCreatedSignalId = null;

        this._connectDisplaySignals();
        this._trackExistingWindows();
    }

    _connectDisplaySignals() {
        this._windowCreatedSignalId = global.display.connect(
            'window-created',
            this._onWindowCreated.bind(this)
        );
    }

    _trackExistingWindows() {
        const actors = global.get_window_actors();
        for (let i = 0; i < actors.length; i++) {
            const metaWindow = actors[i] ? actors[i].meta_window : null;
            if (metaWindow) {
                this._trackWindow(metaWindow, false);
            }
        }
    }

    _onWindowCreated(_display, metaWindow) {
        if (!metaWindow) {
            return;
        }

        this._trackWindow(metaWindow, true);
    }

    _trackWindow(metaWindow, evaluateAfterDelay) {
        if (!metaWindow || this._trackedWindows.has(metaWindow)) {
            return;
        }

        const entry = {
            signals: [],
            debounceId: null,
            originalWorkspace: null,
            originalWorkspaceIndex: -1,
            dedicatedWorkspace: null,
            processing: false
        };

        const onStateChanged = () => {
            this._scheduleEvaluation(metaWindow, STATE_CHANGE_DEBOUNCE_MS);
        };

        entry.signals.push(metaWindow.connect('notify::maximized-horizontally', onStateChanged));
        entry.signals.push(metaWindow.connect('notify::maximized-vertically', onStateChanged));
        entry.signals.push(metaWindow.connect('notify::fullscreen', onStateChanged));
        entry.signals.push(metaWindow.connect('unmanaged', () => {
            this._onWindowUnmanaged(metaWindow);
        }));

        this._trackedWindows.set(metaWindow, entry);

        if (evaluateAfterDelay) {
            this._scheduleEvaluation(metaWindow, INITIAL_WINDOW_DELAY_MS);
        }
    }

    _scheduleEvaluation(metaWindow, delayMs) {
        const entry = this._trackedWindows.get(metaWindow);
        if (!entry) {
            return;
        }

        if (entry.debounceId) {
            GLib.source_remove(entry.debounceId);
            entry.debounceId = null;
        }

        entry.debounceId = GLib.timeout_add(GLib.PRIORITY_DEFAULT, delayMs, () => {
            entry.debounceId = null;
            this._evaluateWindow(metaWindow);
            return GLib.SOURCE_REMOVE;
        });
    }

    _isWindowInTargetState(metaWindow) {
        const isFullyMaximized = Boolean(metaWindow.maximized_horizontally && metaWindow.maximized_vertically);
        const isFullscreen = Boolean(this._settingsManager.handleFullscreen && metaWindow.is_fullscreen());
        return isFullyMaximized || isFullscreen;
    }

    _isMonitorAllowed(metaWindow) {
        const primaryMonitor = global.display.get_primary_monitor();
        const winMonitor = metaWindow.get_monitor();

        if (this._settingsManager.primaryMonitorOnly || this._settingsManager.isWorkspacesOnlyOnPrimary()) {
            return winMonitor === primaryMonitor;
        }

        return true;
    }

    _resolveOriginalWorkspace(entry) {
        if (!entry) {
            return null;
        }

        if (entry.originalWorkspace && this._workspaceManager.isWorkspaceValid(entry.originalWorkspace)) {
            return entry.originalWorkspace;
        }

        if (entry.originalWorkspaceIndex >= 0) {
            return this._workspaceManager.getWorkspaceByIndex(entry.originalWorkspaceIndex);
        }

        return null;
    }

    _evaluateWindow(metaWindow) {
        const entry = this._trackedWindows.get(metaWindow);
        if (!entry || entry.processing || !this._settingsManager || !this._workspaceManager) {
            return;
        }

        if (metaWindow.minimized) {
            return;
        }

        entry.processing = true;
        try {
            const currentWorkspace = metaWindow.get_workspace();
            if (!currentWorkspace) {
                return;
            }

            const inTargetState = this._isWindowInTargetState(metaWindow);

            if (inTargetState && !entry.dedicatedWorkspace) {
                if (!this._workspaceManager.isEligibleWindow(metaWindow)) {
                    return;
                }

                if (this._settingsManager.isBlacklisted(metaWindow)) {
                    return;
                }

                if (!this._isMonitorAllowed(metaWindow)) {
                    return;
                }

                const monitorIndex = metaWindow.get_monitor();
                if (!this._workspaceManager.hasOtherWindows(currentWorkspace, metaWindow, monitorIndex)) {
                    return;
                }

                const targetWorkspace = this._workspaceManager.findOrCreateTargetWorkspace(currentWorkspace);
                if (!targetWorkspace || targetWorkspace === currentWorkspace) {
                    return;
                }

                entry.originalWorkspace = currentWorkspace;
                entry.originalWorkspaceIndex = currentWorkspace.index();
                entry.dedicatedWorkspace = targetWorkspace;

                this._workspaceManager.moveWindowToWorkspace(metaWindow, targetWorkspace, true);
                return;
            }

            if (!inTargetState && entry.dedicatedWorkspace) {
                const dedicatedWorkspace = entry.dedicatedWorkspace;
                const originalWorkspace = this._resolveOriginalWorkspace(entry);

                entry.dedicatedWorkspace = null;
                entry.originalWorkspace = null;
                entry.originalWorkspaceIndex = -1;

                if (
                    this._settingsManager.returnToOriginalWorkspace &&
                    originalWorkspace &&
                    originalWorkspace !== currentWorkspace
                ) {
                    this._workspaceManager.moveWindowToWorkspace(metaWindow, originalWorkspace, true);
                }

                this._workspaceManager.cleanupWorkspaceIfCreated(dedicatedWorkspace, metaWindow);
            }
        } catch (e) {
            global.logError(`${this._uuid}: Error evaluating window state: ${e}`);
        } finally {
            entry.processing = false;
        }
    }

    _onWindowUnmanaged(metaWindow) {
        const entry = this._trackedWindows.get(metaWindow);
        if (!entry) {
            return;
        }

        this._detachWindowEntry(metaWindow, entry);
        this._trackedWindows.delete(metaWindow);

        if (!entry.dedicatedWorkspace || !this._workspaceManager) {
            return;
        }

        const dedicatedWorkspace = entry.dedicatedWorkspace;
        const originalWorkspace = this._resolveOriginalWorkspace(entry);

        let timerId = null;
        timerId = GLib.timeout_add(GLib.PRIORITY_DEFAULT, UNMANAGED_CLEANUP_DELAY_MS, () => {
            if (this._cleanupTimers) {
                this._cleanupTimers.delete(timerId);
            }

            if (!this._workspaceManager) {
                return GLib.SOURCE_REMOVE;
            }

            try {
                const activeWorkspace = this._workspaceManager.getActiveWorkspace();
                if (
                    originalWorkspace &&
                    originalWorkspace !== dedicatedWorkspace &&
                    activeWorkspace === dedicatedWorkspace &&
                    this._workspaceManager.isWorkspaceEmpty(dedicatedWorkspace, metaWindow)
                ) {
                    this._workspaceManager.activateWorkspace(originalWorkspace);
                }

                this._workspaceManager.cleanupWorkspaceIfCreated(dedicatedWorkspace, metaWindow);
            } catch (e) {
                global.logError(`${this._uuid}: Error cleaning up workspace on window close: ${e}`);
            }

            return GLib.SOURCE_REMOVE;
        });

        this._cleanupTimers.add(timerId);
    }

    _detachWindowEntry(metaWindow, entry) {
        if (entry.debounceId) {
            GLib.source_remove(entry.debounceId);
            entry.debounceId = null;
        }

        if (entry.signals && entry.signals.length > 0) {
            for (let i = 0; i < entry.signals.length; i++) {
                try {
                    metaWindow.disconnect(entry.signals[i]);
                } catch (e) {
                    // Window may already be disposed by Muffin
                }
            }
            entry.signals = [];
        }
    }

    destroy() {
        if (this._windowCreatedSignalId) {
            try {
                global.display.disconnect(this._windowCreatedSignalId);
            } catch (e) {
                global.logError(`${this._uuid}: Error disconnecting window-created signal: ${e}`);
            }
            this._windowCreatedSignalId = null;
        }

        if (this._cleanupTimers) {
            for (const timerId of this._cleanupTimers) {
                GLib.source_remove(timerId);
            }
            this._cleanupTimers.clear();
            this._cleanupTimers = null;
        }

        if (this._trackedWindows) {
            for (const [metaWindow, entry] of this._trackedWindows.entries()) {
                this._detachWindowEntry(metaWindow, entry);
            }
            this._trackedWindows.clear();
            this._trackedWindows = null;
        }

        this._settingsManager = null;
        this._workspaceManager = null;
    }
};
