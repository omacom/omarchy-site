# AGENTS.md

The site runs on many domains. Use root-relative paths for local pages and assets so they load from the current domain. When a site URL must be absolute, use the target locale’s domain from `src/i18n/locales.json` instead of hardcoding `omarchy.org`.
