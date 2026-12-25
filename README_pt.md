# Maximize to Workspace (Extensão para Cinnamon)

[![Licença: GPL v3](https://img.shields.io/badge/License-GPLv3-blue.svg)](LICENSE)
[![Cinnamon](https://img.shields.io/badge/Cinnamon-5.4%20--%206.8-87cf3e.svg)](https://github.com/linuxmint/cinnamon)

> **[Read in English](README.md)**

Extensão para **Cinnamon / Muffin** (`maximize-to-workspace@phenrique-coder`) inspirada nas extensões do GNOME *Maximize Window Into New Workspace* e *ScreenToSpace*, que move automaticamente janelas maximizadas (e opcionalmente em tela cheia) para uma área de trabalho dedicada, devolvendo-as ao desmaximizar e removendo áreas temporárias vazias.

## Capturas de Tela

![Maximize to Workspace — Modos Claro e Escuro](screenshot.png)

| Tela | Modo Claro | Modo Escuro |
| :---: | :---: | :---: |
| **Geral** | ![Geral Claro](screenshots/general-light.png) | ![Geral Escuro](screenshots/general-dark.png) |
| **Visão Geral e Gestos** | ![Visão Geral e Gestos Claro](screenshots/overview-gestures-light.png) | ![Visão Geral e Gestos Escuro](screenshots/overview-gestures-dark.png) |
| **Apps Ignorados** | ![Apps Ignorados Claro](screenshots/ignored-apps-light.png) | ![Apps Ignorados Escuro](screenshots/ignored-apps-dark.png) |

## Recursos

- **Alocação inteligente de área de trabalho:** Só move a janela quando existe outra janela elegível na área de trabalho atual (se já estiver sozinha, permanece ali).
- **Estratégia configurável:** Reutiliza uma área de trabalho vazia existente (padrão) ou cria sempre uma nova no final.
- **Integração com workspaces dinâmicos nativos do Muffin:** Toggle sincronizado bidirecionalmente com `org.cinnamon.muffin dynamic-workspaces`. Adapta-se automaticamente ao ciclo de vida dinâmico do Muffin sem conflitos ou gerencia criação/remoção sob demanda quando desativado.
- **Retorno e limpeza automáticos:** Devolve janelas desmaximizadas para a área de trabalho original (se ainda existir), retorna o foco ao fechar a janela e remove automaticamente áreas de trabalho que ficarem vazias (mantendo sempre no mínimo 1 área de trabalho).
- **Suporte a tela cheia (opcional):** Desativado por padrão; trata transições maximizado ↔ tela cheia na área dedicada sem criar áreas extras nem devolver a janela prematuramente.
- **Compatível com *tiling*:** Dispara apenas em maximização total (horizontal + vertical), ignorando *tiling* lateral ou em quadrantes.
- **Suporte a múltiplos monitores:** Apenas no monitor primário por padrão; quando ativado em todos os monitores, verifica janelas no mesmo monitor e respeita `workspaces-only-on-primary` do Muffin.
- **Janelas minimizadas configuráveis:** Escolha se janelas minimizadas devem ser ignoradas (padrão) ou consideradas ao checar se a área está ocupada.
- **Gesto em 2 estágios com 3 dedos (opcional):** Deslize para cima 1x para abrir a Visão de Janelas (`Overview`/`Scale`) e 2x para abrir Todas as Áreas de Trabalho (`Expo`); deslizar para baixo volta um estágio por vez (`Expo` → `Overview` → `Desktop`) acompanhando os dedos ao vivo.
- **Navegação com mouse e teclado:** Troque de área de trabalho em qualquer ponto da tela segurando `Super + scroll do mouse` (sem rolar a janela abaixo), pressione `Super` 2x rápido (< 1s, configurável) para abrir a Visão de Janelas, role o scroll dentro da Visão de Janelas para navegar entre áreas sem fechá-la, personalize direção/ciclo contínuo do scroll e configure opcionalmente um atalho de teclado para alternar `Área de Trabalho → Visão de Janelas → Todas as Áreas`.
- **Barra de previews ao vivo na Visão de Janelas (opcional):** Exibe miniaturas clicáveis em tempo real de cada área de trabalho no topo da Visão de Janelas, com arrastar e soltar de janelas para as miniaturas ou `+`, botão direito para trocar mantendo o Overview aberto, botão do meio ou `×` para remover área, criação pelo `+` em segundo plano (foco configurável), **Todas as Áreas** (`Expo`) e botão de engrenagem para **Configurações**.
- **Alt+Tab em todas as áreas de trabalho:** Toggle sincronizado bidirecionalmente com `org.cinnamon alttab-switcher-show-all-workspaces`.
- **Seletor de áreas de trabalho no painel e ícone na bandeja (opcional):** Exiba um indicador compacto de áreas de trabalho (`1`, `2`, `3`...) no painel do Cinnamon (clique para alternar, botão do meio para remover, scroll para navegar) e/ou coloque o ícone da extensão na bandeja do painel com menu rápido para áreas de trabalho, Visão de Janelas, Todas as Áreas e Configurações.
- **Blacklist de aplicativos (`WM_CLASS`):** Lista editável nativa nas Configurações do Cinnamon (comparação *case-insensitive*).

## Compatibilidade

- Linux Mint / Cinnamon **5.4 – 6.8** (sessões **X11** e **Wayland**)

## Idiomas Suportados

Inglês (padrão), Português do Brasil (`pt_BR`), Português Europeu (`pt_PT`), Espanhol (`es`), Francês (`fr`), Alemão (`de`), Italiano (`it`), Russo (`ru`), Chinês Simplificado (`zh_CN`), Japonês (`ja`), Holandês (`nl`), Polonês (`pl`) e Ucraniano (`uk`).

## Instalação

```bash
git clone https://github.com/phenrique-coder/Maximize-To-Workspace-Cinnamon.git
cd Maximize-To-Workspace-Cinnamon
./install.sh
```

Depois abra **Configurações do Sistema → Extensões**, procure **Maximizar para Área de Trabalho** (*Maximize to Workspace*) e ative-a.

Para desinstalar:

```bash
./install.sh --uninstall
```

## Depuração

- **Logs em tempo real:** `tail -f ~/.xsession-errors` ou `journalctl -f /usr/bin/cinnamon`
- **Looking Glass:** `Alt+F2` → `lg` → aba **Log**
- **Recarregar extensão (funciona em Wayland e X11, incluindo `lib/*.js` no Cinnamon 6.x):**
  ```bash
  dbus-send --session --dest=org.Cinnamon --type=method_call /org/Cinnamon org.Cinnamon.ReloadXlet string:'maximize-to-workspace@phenrique-coder' string:'EXTENSION'
  ```
- **Reiniciar o shell do Cinnamon (somente X11, para cache de `lib/*.js` no Cinnamon 5.x):** Pressione `Alt+F2` → `r` → `Enter`.
- **Testar janela de configurações pelo terminal:**
  ```bash
  python3 /usr/share/cinnamon/cinnamon-settings/xlet-settings.py extension maximize-to-workspace@phenrique-coder
  ```

## Empacotamento

```bash
./package.sh
```

Valida JSONs, sintaxe JavaScript (`cjs`) e catálogos gettext (`msgfmt --check`), gerando `dist/maximize-to-workspace@phenrique-coder-vX.Y.Z.zip`.

## Licença

GPL-3.0 — veja [LICENSE](LICENSE).
