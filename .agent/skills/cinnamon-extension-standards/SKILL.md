---
name: cinnamon-extension-standards
description: Padrões oficiais do Cinnamon Spices para extensões, sintaxe CJS/GJS (var exports), ExtensionSettings, settings-schema.json, traduções gettext e pegadinhas técnicas do Cinnamon/Muffin.
---

# Padrões de Desenvolvimento de Extensões Cinnamon (Spices)

Use esta skill sempre que criar ou editar arquivos em `files/maximize-to-workspace@phenrique-coder/`.

## Estrutura Oficial Cinnamon Spices (Extensions)

```text
info.json
files/maximize-to-workspace@phenrique-coder/
├── metadata.json
├── settings-schema.json
├── extension.js
├── lib/
└── po/
```

## Sistema de Módulos (CJS / GJS)

- **Não use `require()` / `module.exports`** (gera aviso de depreciação no Looking Glass) nem ESM (`import`/`export`).
- Em `lib/*.js`, exporte usando `var`:
  ```js
  var MeuModulo = class MeuModulo { ... };
  ```
- Em `extension.js`, importe via `extensionSystem`:
  ```js
  const LocalLib = imports.ui.extensionSystem.extensions[UUID].lib;
  const { MeuModulo } = LocalLib.meuModulo;
  ```
- Exporte as três funções obrigatórias de ciclo de vida de uma extensão Cinnamon:
  - `function init(metadata)`
  - `function enable()`
  - `function disable()`

## Regras de `settings-schema.json`

- Em `combobox`, o objeto `options` segue o formato `{ "Texto exibido": "valor-salvo" }`.
- Em widgets `list`, cada coluna em `columns` deve definir `id`, `title`, `type` (`"string"`, `"boolean"`, `"integer"`, etc.) e `default`.
- Use `Settings.ExtensionSettings(this, UUID)` em vez de `AppletSettings`.

## Pegadinhas do Cinnamon / Muffin

- **Callbacks de `settings.bind()`:** `Lang.bind(bindObject, callback, user_data)` passa `undefined` como 1º argumento quando `user_data` é omitido. Leia sempre a propriedade em `this`, nunca o parâmetro do callback.
- **Maximização total vs Tiling:** `Meta.Window.get_maximized()` retorna uma bitmask de `Meta.MaximizeFlags`. Verifique `flags === Meta.MaximizeFlags.BOTH` (ou `maximized_horizontally && maximized_vertically`) para ignorar *tiling* lateral/quadrantes.
- **Workspaces:** Use `global.workspace_manager` (com fallback para `global.screen` apenas se necessário em versões muito antigas) e `Main._addWorkspace()` / `Main._removeWorkspace(ws)` para manter os nomes de workspaces sincronizados.

## Traduções (`gettext`)

- Inicialize o domínio com `Gettext.bindtextdomain(UUID, GLib.get_home_dir() + '/.local/share/locale')`.
- Envolva toda string de UI em `extension.js` com `_("...")`.
- Atualize `po/maximize-to-workspace@phenrique-coder.pot` e `po/pt_BR.po` (com cabeçalhos completos `PO-Revision-Date`, `Last-Translator`, `Language-Team`).
- Valide com `msgfmt --check -o /dev/null files/maximize-to-workspace@phenrique-coder/po/pt_BR.po` (deve retornar 0 sem avisos).
