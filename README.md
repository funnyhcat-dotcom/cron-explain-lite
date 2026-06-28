# cron-explain-lite

Explain cron expressions in plain English from the terminal.

A tiny zero-dependency CLI for checking crontab entries, GitHub Actions schedules, server jobs, and uptime monitors before you paste them into production.

## Quick start

```bash
npx cron-explain-lite "*/15 9-17 * * 1-5"
```

```bash
# presets work too
npx cron-explain-lite "@daily"

# markdown report
npx cron-explain-lite "0 9 * * 1-5" --format markdown

# fail CI if the expression has warnings
npx cron-explain-lite "0 0 1 * 1" --fail-on-warning
```

## Supports

- 5-field cron expressions
- presets like `@daily`, `@weekly`, `@monthly`, `@hourly`
- `*`, ranges, lists, and step values
- text / json / markdown output
- warnings for out-of-range values and day-of-month + day-of-week ambiguity

## License

MIT
