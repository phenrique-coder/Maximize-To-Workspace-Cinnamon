# Registro de Alterações

Todas as alterações relevantes neste projeto serão documentadas neste arquivo.

O formato segue [Keep a Changelog](https://keepachangelog.com/pt-BR/1.1.0/),
e este projeto adota [Versionamento Semântico](https://semver.org/lang/pt-BR/).

## [1.4.0] - 2026-12-21

### Adicionado
- **Seletor de áreas de trabalho no painel (`showWorkspacesInPanel`):** Opção para exibir um indicador compacto de áreas de trabalho (`1`, `2`, `3`...) no painel do Cinnamon, com destaque da área ativa, dicas com o nome da área, troca com um clique, remoção com clique do meio (respeitando áreas dinâmicas do Muffin) e navegação pela roda do mouse.
- **Ícone na bandeja de aplicativos com menu rápido (`showTrayIcon`):** Opção para exibir o ícone da extensão na bandeja do painel, abrindo um menu rápido para alternar ou adicionar áreas de trabalho, abrir a Visão de Janelas ou Todas as Áreas (Expo) e acessar diretamente as Configurações da extensão.

## [1.3.0] - 2026-12-20

### Adicionado
- **Troca de área de trabalho com `Super + Scroll` (`enableSuperScrollWorkspace`):** Segure a tecla `Super` e gire a roda do mouse em qualquer lugar da tela para alternar entre áreas de trabalho sem rolar a janela abaixo do cursor, usando um helper leve X11 (`lib/x11InputHelper.py`).
- **Toque duplo rápido na tecla `Super` para abrir a Visão de Janelas (`enableDoubleTapSuper`, `doubleTapSuperInterval`):** Pressione `Super` duas vezes rapidamente (configurável de 200 a 950 ms, padrão 450 ms) para exibir as janelas ativas na Visão de Janelas, fechando automaticamente o menu se tiver sido aberto no primeiro toque.
- **Scroll do mouse na Visão de Janelas (`enableOverviewScrollWorkspace`):** Role a roda do mouse (ou rolagem suave) enquanto a Visão de Janelas estiver aberta para navegar suavemente entre as áreas de trabalho sem fechar a visão.
- **Opções de direção do scroll e ciclo contínuo (`invertScrollDirection`, `wrapAroundWorkspaceScroll`):** Permite inverter a direção do scroll e opcionalmente voltar da última área de trabalho para a primeira (e vice-versa).
- **Atalho de teclado opcional para alternar estágios de visão (`toggleOverviewStageShortcut`):** Alterna entre Área de Trabalho → Visão de Janelas → Todas as Áreas (Expo) → Área de Trabalho pelo teclado.
- **Ações extras de mouse na barra de áreas do Overview:** Clique com o botão direito em uma miniatura para trocar de área mantendo a Visão de Janelas aberta; clique com o botão do meio em uma miniatura removível para fechar aquela área de trabalho.

## [1.2.0] - 2026-12-20

### Adicionado
- **Suporte a múltiplos idiomas (11 novas traduções):** Adicionados catálogos gettext completos (`po/*.po`) para Espanhol (`es`), Francês (`fr`), Alemão (`de`), Italiano (`it`), Russo (`ru`), Chinês Simplificado (`zh_CN`), Japonês (`ja`), Holandês (`nl`), Polonês (`pl`), Ucraniano (`uk`) e Português Europeu (`pt_PT`), além de Inglês (padrão) e Português do Brasil (`pt_BR`).

## [1.1.0] - 2026-12-20

### Adicionado
- **Arrastar e soltar (Drag & Drop) janelas na Visão de Janelas:** Arraste qualquer janela para a miniatura de outra área de trabalho na barra superior (ou para o botão `+` para criar uma nova área e movê-la direto para lá), com destaque no alvo e remoção imediata da janela na área de origem.
- **Botão de engrenagem para configurações na barra do Overview:** Botão compacto com ícone de engrenagem no canto direito da barra para abrir as configurações da extensão diretamente.
- **Foco configurável ao criar área pelo `+` (`switchToNewWorkspaceOnAdd`):** Opção na aba **Visão Geral e Gestos** (desativada por padrão) para criar novas áreas em segundo plano sem sair da área/visão atual ou alternar o foco imediatamente.

## [1.0.0] - 2026-12-19

### Adicionado
- Lançamento inicial da extensão **Maximize to Workspace** (`maximize-to-workspace@phenrique-coder`) para Cinnamon 5.4 – 6.8.
- Movimentação automática de janelas em maximização total (ignorando *tiling* lateral/quadrantes) para uma área de trabalho dedicada quando há outras janelas elegíveis.
- Estratégia configurável de alocação de área de trabalho (`reuse-empty` ou `always-new`).
- Toggle sincronizado bidirecionalmente com áreas de trabalho dinâmicas nativas do Muffin (`org.cinnamon.muffin dynamic-workspaces`).
- Retorno automático para a área de trabalho original ao desmaximizar, retorno de foco ao fechar a janela e remoção automática de áreas de trabalho que ficarem vazias (mantendo sempre pelo menos 1 área).
- Suporte opcional a janelas em tela cheia (`handleFullscreen`) com transições suaves entre maximizado e tela cheia.
- Controle de múltiplos monitores (`primaryMonitorOnly`) com verificação por monitor e respeito a `workspaces-only-on-primary` do Muffin.
- Opção configurável para contar ou ignorar janelas minimizadas (`countMinimizedWindows`).
- Gesto em 2 estágios com 3 dedos (`enableTwoStageSwipe`): deslizar para cima 1x abre a Visão de Janelas (`Overview`/`Scale`), deslizar para cima 2x abre Todas as Áreas de Trabalho (`Expo`); deslizar para baixo volta um estágio por vez (`Expo` → `Overview` → `Desktop`).
- Barra clicável de áreas de trabalho no topo da Visão de Janelas (`showWorkspaceBarInOverview`) com botões de áreas, botão `+` e botão **Todas as Áreas** (`Expo`).
- Toggle sincronizado bidirecionalmente para mostrar janelas de todas as áreas de trabalho no Alt+Tab (`altTabAllWorkspaces` ↔ `org.cinnamon alttab-switcher-show-all-workspaces`).
- Widget `list` nativo do Cinnamon para blacklist de aplicativos por `WM_CLASS` (*case-insensitive*).
- Tradução completa para Português do Brasil (`po/pt_BR.po`), `install.sh`, `package.sh` e workflows de CI/Release no GitHub Actions.
