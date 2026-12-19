---
name: github-release-and-prs
description: Fluxo oficial de branches, Pull Requests na main protegida, criação de tags vX.Y.Z para disparar release.yml, proteção da main via Ruleset e submissão ao Cinnamon Spices.
---

# Fluxo de PRs, Proteção da Main e Releases no GitHub

Use esta skill para abrir PRs, aplicar proteção na `main` ou publicar uma nova versão.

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
   msgfmt --check -o /dev/null files/maximize-to-workspace@phenrique-coder/po/pt_BR.po
   ```
3. Faça push da branch e abra um Pull Request para `main`.
4. Aguarde o check `validate` do GitHub Actions ficar verde, revise/aprove e faça merge do PR.

## 2. Configurar a Proteção da `main` (primeira vez após subir o repo)

Depois de criar o repositório no GitHub e fazer o push inicial da `main`, execute uma única vez:
```bash
chmod +x .github/scripts/setup-branch-protection.sh
./.github/scripts/setup-branch-protection.sh phenrique-coder/Maximize-To-Workspace-Cinnamon
```

## 3. Publicar Nova Release (`release.yml`)

1. Certifique-se de que a versão já foi atualizada em `metadata.json`, `CHANGELOG.md` e `CHANGELOG_pt.md` (via PR mergeado na `main`).
2. Na `main` atualizada, crie e envie a tag correspondente:
   ```bash
   git checkout main && git pull
   git tag -a vX.Y.Z -m "Release vX.Y.Z"
   git push origin vX.Y.Z
   ```
3. O workflow `.github/workflows/release.yml` validará tudo, gerará `dist/maximize-to-workspace@phenrique-coder-vX.Y.Z.zip` e publicará a GitHub Release automaticamente com as notas do `CHANGELOG.md`.

## 4. Submissão ao Cinnamon Spices (`linuxmint/cinnamon-spices-extensions`)

Para publicar na loja oficial do Linux Mint:
1. Adicione um `screenshot.png` na raiz da extensão (ao lado de `info.json` e `files/`).
2. Faça fork de `linuxmint/cinnamon-spices-extensions`, copie a pasta `maximize-to-workspace@phenrique-coder/` (`info.json`, `README.md`, `LICENSE`, `screenshot.png`, `files/maximize-to-workspace@phenrique-coder/`) e abra PR seguindo o checklist oficial do Cinnamon Spices.
