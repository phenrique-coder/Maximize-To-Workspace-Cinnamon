---
name: github-release-and-prs
description: Fluxo oficial de branches, Pull Requests na main protegida, release automática no merge para main, proteção da main via Ruleset e sincronização obrigatória com o fork do Cinnamon Spices (linuxmint/cinnamon-spices-extensions).
---

# Fluxo de PRs, Proteção da Main, Releases e Cinnamon Spices

Use esta skill para abrir PRs, publicar novas versões ou sincronizar alterações com o repositório oficial do **Cinnamon Spices**.

## 1. Fluxo de Desenvolvimento com `main` Protegida

A branch `main` possui Ruleset estrito + `.github/CODEOWNERS` (`* @phenrique-coder`): **nunca** faça commit ou push direto na `main`.

1. Crie uma branch a partir da `main` atualizada:
   ```bash
   git checkout main && git pull
   git checkout -b feat/nome-da-feature   # ou fix/nome-do-bug
   ```
2. Valide tudo localmente antes do commit:
   ```bash
   ./package.sh
   for po in files/maximize-to-workspace@phenrique-coder/po/*.po; do
     msgfmt --check -o /dev/null "$po"
   done
   ```
3. Faça push da branch e abra um Pull Request para `main`.
4. Aguarde o check `validate` do GitHub Actions ficar verde, revise/aprove e faça merge do PR.

## 2. Configurar a Proteção da `main` (primeira vez após subir o repo)

Depois de criar o repositório no GitHub e fazer o push inicial da `main`, execute uma única vez:
```bash
chmod +x .github/scripts/setup-branch-protection.sh
./.github/scripts/setup-branch-protection.sh phenrique-coder/Maximize-To-Workspace-Cinnamon
```

## 3. Publicação Automática de Nova Release (`release.yml`)

O workflow `.github/workflows/release.yml` dispara **automaticamente** no `push` para `main` (após merge de PR) e também aceita tags manuais `v*.*.*`:

1. Antes do merge, certifique-se de que `"version"` em `files/maximize-to-workspace@phenrique-coder/metadata.json` foi incrementado e que a seção correspondente `## [X.Y.Z]` existe em `CHANGELOG.md` e `CHANGELOG_pt.md`.
2. Ao fazer merge do PR na `main`:
   - Se a tag `vX.Y.Z` **ainda não existir**, o workflow valida JSONs, sintaxe JS e catálogos `gettext`, gera `dist/maximize-to-workspace@phenrique-coder-vX.Y.Z.zip`, extrai as notas de `CHANGELOG.md`, cria a tag `vX.Y.Z` e publica a GitHub Release automaticamente.
   - Se a tag `vX.Y.Z` **já existir** (ex.: PR apenas de documentação ou CI), o workflow pula a etapa de release sem erro.

## 4. Sincronização Obrigatória com o Cinnamon Spices (`linuxmint/cinnamon-spices-extensions`)

**IMPORTANTE:** O repositório oficial do Cinnamon Spices **não** sincroniza automaticamente com este repositório. A cada nova versão (`vX.Y.Z`) mergeada na `main`, execute esta etapa para manter a loja oficial do Linux Mint atualizada:

1. Verifique o fork local em `../cinnamon-spices-extensions`:
   - Se ainda houver um PR aberto em `linuxmint/cinnamon-spices-extensions` (ex.: PR inicial de submissão), use a **mesma branch** desse PR para atualizar os arquivos com um novo commit.
   - Se a extensão já estiver na `master` do `linuxmint/cinnamon-spices-extensions`, atualize `master` com `upstream` e crie uma branch nova (ex.: `update-maximize-to-workspace-vX.Y.Z`).
2. Copie **apenas os arquivos da estrutura Spices** para `../cinnamon-spices-extensions/maximize-to-workspace@phenrique-coder/`:
   - `info.json`
   - `README.md`
   - `LICENSE`
   - `screenshot.png` e `screenshots/`
   - `files/maximize-to-workspace@phenrique-coder/` (incluindo `metadata.json`, `settings-schema.json`, `extension.js`, `icon.*`, `lib/` e `po/`)
   - **Não copie:** `.github/`, `.agent/`, `CHANGELOG*.md`, `README_pt.md`, `install.sh`, `package.sh`, `dist/`, `plan/`.
3. Valide JSONs e catálogos `po/*.po` (`msgfmt --check`) dentro do fork.
4. Faça commit (`Update maximize-to-workspace@phenrique-coder to vX.Y.Z`) e push para o fork (atualizando o PR aberto ou abrindo um novo PR em `linuxmint/cinnamon-spices-extensions`).
