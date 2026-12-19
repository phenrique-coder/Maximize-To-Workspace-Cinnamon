---
name: version-and-changelog
description: Procedimento para incremento de versão SemVer no metadata.json e atualização sincronizada dos arquivos CHANGELOG.md, CHANGELOG_pt.md e cabeçalhos gettext.
---

# Versionamento SemVer e Atualização de Changelog

Use esta skill sempre que preparar uma nova versão ou finalizar um conjunto de mudanças para PR/release.

## Regras de Versionamento (SemVer)

- **PATCH (`1.0.x`):** correções de bugs, ajustes de tradução, melhorias de compatibilidade sem mudar o contrato.
- **MINOR (`1.x.0`):** novos recursos (ex.: nova regra de workspace, nova opção de UI) mantendo compatibilidade.
- **MAJOR (`x.0.0`):** mudanças incompatíveis em chaves de configuração ou estrutura da extensão.

## Arquivos a Atualizar em Sincronia

1. `files/maximize-to-workspace@phenrique-coder/metadata.json` → campo `"version": "X.Y.Z"`.
2. `files/maximize-to-workspace@phenrique-coder/po/maximize-to-workspace@phenrique-coder.pot` e `po/pt_BR.po` → atualizar `Project-Id-Version` e `PO-Revision-Date` quando houver novas strings ou bump de versão.
3. `CHANGELOG.md` (Inglês) → adicionar seção `## [X.Y.Z] - YYYY-MM-DD` com subseções *Keep a Changelog* (`Added`, `Changed`, `Fixed`, `Removed`).
4. `CHANGELOG_pt.md` (Português) → espelhar exatamente a mesma seção `## [X.Y.Z] - YYYY-MM-DD` (`Adicionado`, `Alterado`, `Corrigido`, `Removido`).

## Importante para a Action de Release

O workflow `.github/workflows/release.yml` exige que:
- A tag Git (`vX.Y.Z`) coincida exatamente com `"version"` em `metadata.json`.
- A seção `## [X.Y.Z]` exista em `CHANGELOG.md` (ela é extraída automaticamente como corpo da GitHub Release).
