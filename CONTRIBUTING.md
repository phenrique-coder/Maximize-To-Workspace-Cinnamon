# Contributing

Thank you for your interest in contributing to **Maximize to Workspace**!

## Development Setup

1. Clone the repository and link the extension locally:
   ```bash
   ./install.sh
   ```
2. Enable **Maximize to Workspace** in **System Settings → Extensions**.
3. Follow the rules in [AGENTS.md](AGENTS.md) (CJS/GJS syntax without `require()` or ESM, unconditional cleanup in `disable()`/`destroy()`, and gettext translations).

## Validation Before Opening a Pull Request

Run the packaging and validation script before committing:

```bash
./package.sh
```

Never push directly to `main`; create a feature/fix branch and open a Pull Request.
