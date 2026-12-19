---
name: memory-and-lifecycle
description: Diretrizes de ciclo de vida, desconexão de sinais, remoção de timers GLib e prevenção de vazamentos de memória em extensões Cinnamon.
---

# Gerenciamento de Memória e Ciclo de Vida (Cinnamon Extension)

Use esta skill ao trabalhar com sinais de janelas/display/GSettings, timers e limpeza em `disable()`.

## Regras Obrigatórias

1. **Sem `return` antecipado em limpeza:** Nunca use `if (!this._foo) return;` dentro de `disable()` ou `destroy()`. Proteja cada recurso individualmente com `if (this._foo) { ... }`.
2. **Timers GLib (`GLib.timeout_add` / `GLib.timeout_add_seconds`):**
   - Armazene cada ID em uma propriedade ou no registro da janela no `Map`.
   - Sempre remova o timer anterior antes de criar um novo:
     ```js
     if (entry.debounceId) {
         GLib.source_remove(entry.debounceId);
         entry.debounceId = null;
     }
     ```
   - Zere o ID imediatamente no início do callback de timers *one-shot* (`GLib.SOURCE_REMOVE`).
3. **Sinais (`global.display`, `global.window_manager`, `Meta.Window`, `GSettings`):**
   - Guarde todos os IDs retornados por `.connect(...)` e desconecte em `destroy()` antes de zerar as referências.
   - Ao acompanhar janelas (`Meta.Window`), desconecte os sinais tanto quando a janela disparar `unmanaged` quanto em `destroy()` (ao desativar a extensão).
4. **Settings da Extensão:**
   - Em `disable()` / `SettingsManager.destroy()`, sempre finalize as configurações com `this._settings.finalize()` e desconecte quaisquer sinais de `Gio.Settings`.
5. **Reentrância:**
   - Use um conjunto/flag de janelas em processamento ao mover janelas entre workspaces para evitar loops de sinais disparados pelo próprio movimento.
