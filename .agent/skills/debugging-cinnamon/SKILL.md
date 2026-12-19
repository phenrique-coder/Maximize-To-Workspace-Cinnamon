---
name: debugging-cinnamon
description: Comandos e procedimentos de depuração para extensões Cinnamon: validação de sintaxe CJS, ReloadXlet via D-Bus, cache de sub-módulos lib/, xlet-settings e monitoramento de logs.
---

# Depuração e Testes no Cinnamon

Use esta skill para validar alterações, recarregar a extensão em desenvolvimento e diagnosticar erros de runtime.

## 1. Validação de Sintaxe e JSON

```bash
EXT="files/maximize-to-workspace@phenrique-coder"
python3 -m json.tool info.json > /dev/null
python3 -m json.tool "$EXT/metadata.json" > /dev/null
python3 -m json.tool "$EXT/settings-schema.json" > /dev/null
msgfmt --check -o /dev/null "$EXT/po/pt_BR.po"
```

Validação de sintaxe JavaScript com o próprio motor `cjs`:
```bash
cjs -c '
const Gio = imports.gi.Gio;
const base = "files/maximize-to-workspace@phenrique-coder";
for (const f of ["extension.js", "lib/settingsManager.js", "lib/workspaceManager.js", "lib/windowTracker.js"]) {
  const [, bytes] = Gio.File.new_for_path(base + "/" + f).load_contents(null);
  new Function(new TextDecoder("utf-8").decode(bytes));
  print("OK: " + f);
}
'
```

## 2. Recarregar a Extensão no Cinnamon

- **Mudanças apenas em `extension.js` ou `settings-schema.json`:**
  ```bash
  dbus-send --session --dest=org.Cinnamon --type=method_call /org/Cinnamon org.Cinnamon.ReloadXlet string:'maximize-to-workspace@phenrique-coder' string:'EXTENSION'
  ```
- **Mudanças em qualquer arquivo de `lib/*.js`:**
  O GJS do Cinnamon mantém sub-módulos em cache durante `ReloadXlet`. Reinicie o shell do Cinnamon com `Alt+F2` → `r` → `Enter` (não fecha janelas abertas).

## 3. Depurar Janela de Configurações (`xlet-settings`)

Se a janela de configurações não abrir, rode diretamente no terminal para ver o traceback Python/GTK:
```bash
python3 /usr/share/cinnamon/cinnamon-settings/xlet-settings.py extension maximize-to-workspace@phenrique-coder
```

## 4. Logs em Tempo Real

- Terminal: `tail -f ~/.xsession-errors` ou `journalctl -f /usr/bin/cinnamon`
- Looking Glass (UI do Cinnamon): `Alt+F2` → `lg` → aba **Log**.
