#!/usr/bin/env bash
set -euo pipefail

UUID="maximize-to-workspace@phenrique-coder"
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
EXT_DIR="${SCRIPT_DIR}/files/${UUID}"
DIST_DIR="${SCRIPT_DIR}/dist"

VERSION="$(python3 -c "import json; print(json.load(open('${EXT_DIR}/metadata.json'))['version'])")"
ZIP_PATH="${DIST_DIR}/${UUID}-v${VERSION}.zip"

echo "Validating info.json, metadata.json and settings-schema.json..."
python3 -m json.tool "${SCRIPT_DIR}/info.json" > /dev/null
python3 -m json.tool "${EXT_DIR}/metadata.json" > /dev/null
python3 -m json.tool "${EXT_DIR}/settings-schema.json" > /dev/null

if command -v cjs >/dev/null 2>&1; then
    echo "Validating JavaScript syntax with cjs..."
    cjs -c "
const Gio = imports.gi.Gio;
const base = '${EXT_DIR}';
for (const f of ['extension.js', 'lib/settingsManager.js', 'lib/workspaceManager.js', 'lib/windowTracker.js', 'lib/gestureManager.js', 'lib/overviewWorkspaceBar.js', 'lib/workspaceSwitchOsd.js', 'lib/inputNavigationManager.js', 'lib/panelIndicatorManager.js']) {
    const [, bytes] = Gio.File.new_for_path(base + '/' + f).load_contents(null);
    new Function(new TextDecoder('utf-8').decode(bytes));
}
"
fi

if command -v python3 >/dev/null 2>&1 && [[ -f "${EXT_DIR}/lib/x11InputHelper.py" ]]; then
    echo "Validating Python helper syntax..."
    python3 -m py_compile "${EXT_DIR}/lib/x11InputHelper.py"
    rm -rf "${EXT_DIR}/lib/__pycache__"
fi

if command -v msgfmt >/dev/null 2>&1; then
    echo "Validating gettext translation catalogs..."
    for po_file in "${EXT_DIR}"/po/*.po; do
        [[ -f "${po_file}" ]] || continue
        msgfmt --check -o /dev/null "${po_file}"
    done
fi

mkdir -p "${DIST_DIR}"
rm -f "${ZIP_PATH}"

(
    cd "${SCRIPT_DIR}/files"
    zip -r "${ZIP_PATH}" "${UUID}" -x "*/.git/*" "*/__pycache__/*" "*.swp"
)

echo "Created package: ${ZIP_PATH}"
