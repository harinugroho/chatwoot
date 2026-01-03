# Chatwoot Dev Rules

## Build/Test
- `bundle install && pnpm install`
- `pnpm dev` / `overmind start -f Procfile.dev`
- `pnpm eslint(:fix)`, `bundle exec rubocop -a`
- `pnpm test`, `bundle exec rspec [file]`
- Use `rbenv` & `bundle exec`.

## Standards
- **Ruby**: RuboCop (150 len), compact module/class.
- **Vue**: PascalCase, Composition API (`<script setup>`).
- **Style**: Tailwind ONLY. No custom/scoped CSS.
- **I18n**: `en.yml`/`en.json` only. No bare strings.
- **Commits**: Conventional `type(scope): msg`.

## Principles
- MVP & Happy-path first. No over-engineering.
- Minimal, readable code.
- Avoid specs unless asked.

## Enterprise Compatibility
- Check `enterprise/` for overrides before editing.
- **Search**: `rg "Name" app enterprise`.
- **Extend**: Use `prepend_mod_with`/hooks. No hard forks.
- **Config**: Use flags/config for plan logic.
- **Tests**: Mirror specs in `spec/enterprise`.
