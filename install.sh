#!/usr/bin/env bash
set -euo pipefail

UUID="maximize-to-workspace@phenrique-coder"
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
SRC_DIR="${SCRIPT_DIR}/files/${UUID}"
EXTENSIONS_DIR="${HOME}/.local/share/cinnamon/extensions"
TARGET_LINK="${EXTENSIONS_DIR}/${UUID}"
LOCALE_BASE="${HOME}/.local/share/locale"

if [[ "${1:-}" == "--uninstall" ]]; then
    if [[ -L "${TARGET_LINK}" || -d "${TARGET_LINK}" ]]; then
        rm -rf "${TARGET_LINK}"
        echo "Removed ${TARGET_LINK}"
    fi
    find "${LOCALE_BASE}" -name "${UUID}.mo" -delete 2>/dev/null || true
    echo "Uninstalled ${UUID}."
    exit 0
fi

mkdir -p "${EXTENSIONS_DIR}"
if [[ -L "${TARGET_LINK}" || -e "${TARGET_LINK}" ]]; then
    rm -rf "${TARGET_LINK}"
fi
ln -s "${SRC_DIR}" "${TARGET_LINK}"
echo "Linked ${TARGET_LINK} -> ${SRC_DIR}"

if command -v msgfmt >/dev/null 2>&1; then
    for po_file in "${SRC_DIR}"/po/*.po; do
        [[ -f "${po_file}" ]] || continue
        lang="$(basename "${po_file}" .po)"
        mo_dir="${LOCALE_BASE}/${lang}/LC_MESSAGES"
        mkdir -p "${mo_dir}"
        msgfmt -o "${mo_dir}/${UUID}.mo" "${po_file}"
        echo "Compiled translation: ${lang} -> ${mo_dir}/${UUID}.mo"
    done
else
    echo "Warning: msgfmt not found, skipping .po translation compilation."
fi

echo "Done! Enable 'Maximize to Workspace' via System Settings -> Extensions."
