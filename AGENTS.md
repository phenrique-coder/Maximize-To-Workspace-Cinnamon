# Diretrizes e Regras de Desenvolvimento (Cinnamon Extension & Spices)

Este repositório contém a extensão **Maximize to Workspace** (`maximize-to-workspace@phenrique-coder`) para **Linux Mint / Cinnamon 5.4 – 6.8**, estruturada no padrão oficial do **Cinnamon Spices** (`files/maximize-to-workspace@phenrique-coder/`).

## 1. Arquitetura CJS / GJS do Cinnamon (Sem `require()` nem ESM)
* **NUNCA** use `require()` / `module.exports` (emite aviso de depreciação no Looking Glass do Cinnamon 6.x) nem sintaxe ESM (`export`/`import`) que não é suportada por extensões do Cinnamon.
* Exporte classes/símbolos em `lib/*.js` usando `var NomeDaClasse = class NomeDaClasse { ... };`.
* Importe módulos locais em `extension.js` via `const LocalLib = imports.ui.extensionSystem.extensions[UUID].lib;`.
* Toda extensão Cinnamon **DEVE** exportar as funções de topo `init(metadata)`, `enable()` e `disable()`.

## 2. Pegadinhas Obrigatórias do Cinnamon / Muffin
* **Callbacks de `Settings.ExtensionSettings.bind()`:** O `settings.js` do Cinnamon usa `Lang.bind(bindObject, callback, user_data)`, então o primeiro argumento passado ao callback é `user_data` (`undefined` quando omitido). Leia sempre a propriedade diretamente em `this` em vez de depender de parâmetros do callback.
* **Workspaces dinâmicos do Muffin (`org.cinnamon.muffin dynamic-workspaces`):** Quando ativo, o Muffin mantém automaticamente uma workspace vazia no final e remove workspaces vazias por conta própria. Nunca chame `Main._removeWorkspace()` sobre workspaces gerenciadas pelo Muffin nesse modo.
* **Múltiplos monitores (`workspaces-only-on-primary`):** Quando `org.cinnamon.muffin workspaces-only-on-primary` estiver ativo, monitores secundários não trocam de workspace — ignore janelas desses monitores.
* **Race conditions no Muffin:** Janelas recém-criadas (`window-created`) podem ainda não ter dimensões/estado final de maximização imediatamente no sinal. Use um debounce curto (`GLib.timeout_add`, ~80ms), cancelando qualquer timer pendente da mesma janela antes de agendar um novo.

## 3. Ciclo de Vida e Gerenciamento de Memória
* Toda desconexão de sinais (`global.display`, `global.window_manager`, `Meta.Window`, `GSettings`), remoção de timers (`GLib.source_remove`), limpeza de mapas/sets e `this.settings.finalize()` **DEVE** ocorrer incondicionalmente em `disable()` e nos métodos `destroy()` de cada módulo em `lib/`.
* **NUNCA** use `return` antecipado em rotinas `destroy()` ou `disable()`.
* Sempre limpe um timeout anterior antes de agendar um novo e zere o ID no início do callback *one-shot* (`GLib.SOURCE_REMOVE`).

## 4. Código Limpo e Traduções
* Não adicione comentários de rastreamento de issues (`// Fix #12`) nem listas numeradas artificiais em comentários.
* Toda string visível ao usuário em `extension.js` (via `_("...")`) e em `settings-schema.json` deve ser adicionada em `po/maximize-to-workspace@phenrique-coder.pot` e traduzida em `po/pt_BR.po` (validado com `msgfmt --check` sem avisos).

## 5. Versionamento, Changelogs e Fluxo de Branch `main` Protegida
* A branch `main` é protegida: **nunca** faça commit ou push direto na `main`. Trabalhe em branches de feature/fix e abra Pull Request.
* A cada mudança relevante:
  1. Atualize `version` (SemVer) em `files/maximize-to-workspace@phenrique-coder/metadata.json`.
  2. Atualize `CHANGELOG.md` e `CHANGELOG_pt.md`.
  3. Valide com `./package.sh` (JSONs + `cjs` + `.zip`) e `msgfmt --check`.
