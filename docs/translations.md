# Translations

One site, shared components, separate static builds. English remains the source of truth. Each of the 51 published editions has one primary address, either a registered domain or a language subdomain under omarchy.org. English uses omarchy.org.

## Build and preview

```sh
npm run build                 # English → dist/client
npm run build:locale -- da    # Danish → dist/da
npm run dev:da                # Danish preview on port 3114
npm run check:translations    # Validate UI/prose and completed translations
npm run parity                # Check page URLs and passthrough files in dist/client
```

Each output contains its own domain, CNAME, canonical URLs, language metadata, language links, and news RSS feed. It can be uploaded to any static host. Building does not publish anything. A new domain needs separate DNS and hosting setup.

## Add another language

1. Register its language code, native name (`name`), English name (`englishName`), ISO 15924 script code (`script`: `Latn`, `Cyrl`, `Arab`, `Deva`, `Hans`…), domain, date/number formatting locale (`formatLocale`), Open Graph locale (`ogLocale`), and manual availability (`manual`) in `src/i18n/locales.json`. Use a unique HTTPS origin such as `https://omarchy.dk`. Keep `manual: false` until its manual is translated; an edition with `manual: true` but no `src/i18n/<code>/manual.json` falls back to the English chapters. A right-to-left script (`Arab`, `Hebr`, `Thaa`, `Nkoo`, `Syrc`) must declare `direction: "rtl"`; no other entry sets `direction`. A non-English edition whose domain does not end in a two-letter country code needs an explicit `flag` holding its two-letter country code. Optional `searchTerms` lists other spellings the language switcher should find it by (`["farsi"]`); the native name, English name, code and formatting locale are always searchable, ignoring accents and case. Optional `translationNote` records the edition's variety and style; `scripts/translate-owners.py` puts it in the translator brief. `npm run check:translations` validates the registry fields, including that Node's `Intl` supports the formatting locale.
2. Add `src/i18n/messages/<code>.json`. English strings are keys; translations are values. Product names, commands, keyboard shortcuts, URLs, and menu paths shown in the actual Omarchy interface remain unchanged. Start with an empty JSON object and use `npm run site:translate` to populate it from current English sources; review the result.
3. Add `src/i18n/<code>/blocks.json` for authored HTML prose on the imported main pages. Keys are the original HTML inside prose blocks. Preserve links, IDs, classes, images, and code. This avoids duplicating live patron and team lists.
4. Add `src/i18n/<code>/news.json` with each article's translated title and `sourceHash`, plus the full article HTML in `src/i18n/<code>/news/<original-slug>.html`. Keep original slugs across languages so language switching lands on the same article. The source hash is SHA-256 of the English title, a newline, and the English HTML from `src/data/news-posts.json`.
5. Run `npm run port` and `npm run check:translations`. Once the three strings in `scripts/lib/social-copy.mjs` are translated, follow the [font setup](../scripts/fonts/social/README.md) and run `.venv-fonts/bin/python scripts/prepare-social-fonts.py`.
6. Run `npm run build:locale -- <code>`. Review the rendered pages at desktop and mobile widths before configuring the domain. When publishing an edition or changing its address, update the [language table](#language-and-country-editions) and edition counts in this guide to match the registry. Commit the updated font subsets, `scripts/fonts/social/manifest.json` and the cards under `public/brand/social/<code>/` together.

To register a language before its translations are ready, add `"draft": true` to its entry. The pending queues, translation matrix and strict checks include drafts. Once its social-card text and fonts are ready, build a draft with `npm run build:locale -- <code>`, check it with `python3 scripts/verify-locales.py <code>` and optionally preview it with `npm run deploy:locale -- <code>`. Its own build lists it in the switcher, footer and alternate links. Published editions and the automatic deployment matrix skip drafts. Drop the flag once `npm run check:translations -- --strict-site --strict-news <code>` passes and the domain is ready; the next successful deployment publishes it and updates links across the other editions. In code, `publishedLocales` is the registry without drafts, `locales` and `sortedLocales` are what the current build links to (published, plus itself when it is a draft) and `allLocales` is the registry as written.

The registry also controls the globe switcher beside the theme button, the footer language switch and search-engine alternate links. A translation build whose `manual` is false redirects manual URLs to the English domain, preserving the chapter path; an edition with a translated manual serves its own chapters.

## Updating copy

Use `t('English source copy')` for shared interface text. After English deploys, the workflow fills in UI copy, imported prose and news translations. Articles with missing or stale translations show the current English title and body in the meantime. Run `npm run news:pending` to see the queue, or `npm run check:translations -- --strict-news` to require complete, current news translations. Never update a source hash without translating or reviewing the new source.

Imported main-page prose uses exact English HTML keys. Changing the source creates a new translation task; old translations are never reused for changed copy. Missing UI/prose uses English while Muse catches up. Existing nonempty translations are preserved, including human-reviewed edits. The extractor in `scripts/translation-sources.mjs` reads literal `t()` calls and maintained adapters for dynamic copy such as team descriptions, page prose, SEO, banners, and featured plugin descriptions. New dynamic `t(variable)` sources need an extractor adapter and a test. Use `npm run site:pending` to inspect current gaps, or `npm run check:translations -- --strict-site` to require complete UI/prose coverage.

Video titles, event names, theme names, and product names retain their original wording. Quoted article prose is translated with its attribution preserved. Each language uses its own date and number formatting, while funding amounts remain in USD. Write those amounts with an explicit currency — `1,000,000 USD`, not `$1,000,000` — because a bare `$` is the local currency sign in several countries.

The separate `translate-news.yml` workflow runs after a successful English deployment, on manual dispatch, and hourly to retry unfinished translations. Adding a language to the registry includes it automatically.

## One Muse owner per language

For a large catch-up, `scripts/translate-owners.py` starts one headless Muse session per language. Each owner gets a frozen snapshot of the English sources, validators (`tools/validate.py`) and output files under `~/.local/state/omarchy-owners/<repo>/<code>/` by default. The launcher disables web tools and asks each owner to work in its own output directory without delegating.

To work on one registered language, use its code in place of `de`. Install and authenticate the Muse CLI first. For `publish`, set up `.venv-fonts` and the Noto fonts as described in [Social card fonts](../scripts/fonts/social/README.md).

```sh
mkdir -p "${OMARCHY_OWNERS_DIR:-$HOME/.local/state/omarchy-owners}"
python3 scripts/translate-owners.py prepare --locale de
python3 scripts/translate-owners.py run --locale de
python3 scripts/translate-owners.py status
python3 scripts/translate-owners.py collect --locale de
python3 scripts/translate-owners.py publish --locale de
```

For a batch, `prepare --roster` reads `plans/100-languages-roster.json` (generated by `scripts/language-roster.py`). It adds missing editions as drafts and creates missing catalogues. The roster covers the original 100-language plan. Omit `--locale` from `run` to supervise all prepared languages. An entry's `translationNote` supplies the variety and style brief. The supervisor skips completed owners, retries incomplete sessions up to the attempt limit and backs off on rate limits.

`collect` validates translations, preserves existing nonempty site copy and skips articles whose English changed after the snapshot. Review the results before running `publish`. It collects again, checks site and news coverage, regenerates and checks social fonts, builds and verifies the edition, then removes its draft flag if present. Review and commit the changes to publish them.

## Publish to Cloudflare

Set `CLOUDFLARE_ACCOUNT_ID` in your environment and authenticate Wrangler. Build the Danish site, check the deployment configuration without uploading, then deploy to the `omarchy-da` Worker for a workers.dev preview.

```sh
npm run build:locale -- da
npm run deploy:locale -- da --dry-run
npm run deploy:locale -- da
```

To connect the registered domain, create its Cloudflare zone, preserve any existing DNS records, and set the assigned nameservers through the registrar. Once the zone is active, run the same deployment command with `--domain`. It attaches the language’s primary domain from the locale registry, and Cloudflare provisions HTTPS. This is a separate step from deploying the workers.dev preview.

Language publishing is automatic through `translate-news.yml`. After a translation commit, it builds, verifies and deploys every published non-English edition to Cloudflare. Drafts translate but are not deployed. Before the deploy, the workflow checks the live Worker inventory against the registry so a deployed edition cannot silently lose updates. Manual deployment remains available for recovery.

The `zh-CN` edition has a second, mainland mirror. `.github/workflows/deploy-zh-cn.yml` builds the same edition with `PUBLIC_ISO_ORIGIN=https://iso.omarchy.cn` and uploads it to Aliyun OSS for omarchy.cn. Its primary address, zh.omarchy.org, is still a Cloudflare Worker listed in the registry like every other edition.

## Language and country editions

The site publishes English and 50 translated editions. The English country editions were removed so English has one address on omarchy.org. A country edition remains expressible with `contentLocale`: it reuses another edition's catalogues while keeping its own domain, formatting locale, flag, and deployment, which is how a country-specific build can be added without duplicating translations. `contentLocale` defaults to the edition's own code, and no current entry sets it. Keep one primary address per language. Do not add an alias or another edition for a regional variant. Propose wording improvements to the existing edition instead.

The language menu shows colored country flags and preserves the current pathname, query and fragment when the destination has a translation. Otherwise it opens that language’s home page. Labels use native names, and English uses a globe. The `flag` field supplies the two-letter country code when needed. Arabic, Urdu, Persian and Hebrew declare `direction: "rtl"`. `aliases` lists extra hostnames a Worker custom domain should also answer on; no current edition sets it.

Cloudflare custom domains handle routing and TLS directly. Registered national domains use their assigned Cloudflare nameservers; language subdomains use the omarchy.org zone. Verify HTTPS and the page language before publishing a new primary address.

| Language             | English name          | Primary address                                |
| -------------------- | --------------------- | ---------------------------------------------- |
| English              | English               | [omarchy.org](https://omarchy.org)             |
| العربية              | Arabic                | [omarchy.ae](https://omarchy.ae)               |
| বাংলা                | Bengali               | [bn.omarchy.org](https://bn.omarchy.org)       |
| Bosanski             | Bosnian               | [omarchy.ba](https://omarchy.ba)               |
| Български            | Bulgarian             | [bg.omarchy.org](https://bg.omarchy.org)       |
| Català               | Catalan               | [ca.omarchy.org](https://ca.omarchy.org)       |
| 简体中文             | Chinese (Simplified)  | [zh.omarchy.org](https://zh.omarchy.org)       |
| 繁體中文             | Chinese (Traditional) | [zh-tw.omarchy.org](https://zh-tw.omarchy.org) |
| Hrvatski             | Croatian              | [hr.omarchy.org](https://hr.omarchy.org)       |
| Čeština              | Czech                 | [cs.omarchy.org](https://cs.omarchy.org)       |
| Dansk                | Danish                | [omarchy.dk](https://omarchy.dk)               |
| Nederlands           | Dutch                 | [nl.omarchy.org](https://nl.omarchy.org)       |
| Eesti                | Estonian              | [et.omarchy.org](https://et.omarchy.org)       |
| Filipino             | Filipino              | [omarchy.ph](https://omarchy.ph)               |
| Suomi                | Finnish               | [omarchy.fi](https://omarchy.fi)               |
| Français             | French                | [omarchy.fr](https://omarchy.fr)               |
| Deutsch              | German                | [de.omarchy.org](https://de.omarchy.org)       |
| Ελληνικά             | Greek                 | [omarchy.gr](https://omarchy.gr)               |
| עברית                | Hebrew                | [he.omarchy.org](https://he.omarchy.org)       |
| हिन्दी               | Hindi                 | [omarchy.in](https://omarchy.in)               |
| Magyar               | Hungarian             | [omarchy.hu](https://omarchy.hu)               |
| Íslenska             | Icelandic             | [omarchy.is](https://omarchy.is)               |
| Bahasa Indonesia     | Indonesian            | [id.omarchy.org](https://id.omarchy.org)       |
| Gaeilge              | Irish                 | [ga.omarchy.org](https://ga.omarchy.org)       |
| Italiano             | Italian               | [it.omarchy.org](https://it.omarchy.org)       |
| 日本語               | Japanese              | [omarchy.jp](https://omarchy.jp)               |
| 한국어               | Korean                | [omarchy.kr](https://omarchy.kr)               |
| Latviešu             | Latvian               | [lv.omarchy.org](https://lv.omarchy.org)       |
| Lietuvių             | Lithuanian            | [lt.omarchy.org](https://lt.omarchy.org)       |
| Bahasa Melayu        | Malay                 | [ms.omarchy.org](https://ms.omarchy.org)       |
| Norsk                | Norwegian             | [omarchy.no](https://omarchy.no)               |
| فارسی                | Persian               | [fa.omarchy.org](https://fa.omarchy.org)       |
| Polski               | Polish                | [pl.omarchy.org](https://pl.omarchy.org)       |
| Português (Brasil)   | Portuguese (Brazil)   | [pt-br.omarchy.org](https://pt-br.omarchy.org) |
| Português (Portugal) | Portuguese (Portugal) | [omarchy.pt](https://omarchy.pt)               |
| Română               | Romanian              | [ro.omarchy.org](https://ro.omarchy.org)       |
| Русский              | Russian               | [ru.omarchy.org](https://ru.omarchy.org)       |
| Српски               | Serbian               | [sr.omarchy.org](https://sr.omarchy.org)       |
| සිංහල                | Sinhala               | [si.omarchy.org](https://si.omarchy.org)       |
| Slovenčina           | Slovak                | [sk.omarchy.org](https://sk.omarchy.org)       |
| Slovenščina          | Slovenian             | [sl.omarchy.org](https://sl.omarchy.org)       |
| Español (México)     | Spanish (Mexico)      | [omarchy.mx](https://omarchy.mx)               |
| Kiswahili            | Swahili               | [sw.omarchy.org](https://sw.omarchy.org)       |
| Svenska              | Swedish               | [omarchy.se](https://omarchy.se)               |
| தமிழ்                | Tamil                 | [ta.omarchy.org](https://ta.omarchy.org)       |
| ไทย                  | Thai                  | [th.omarchy.org](https://th.omarchy.org)       |
| Türkçe               | Turkish               | [omarchy.tr](https://omarchy.tr)               |
| Українська           | Ukrainian             | [uk.omarchy.org](https://uk.omarchy.org)       |
| اردو                 | Urdu                  | [ur.omarchy.org](https://ur.omarchy.org)       |
| Oʻzbekcha            | Uzbek                 | [uz.omarchy.org](https://uz.omarchy.org)       |
| Tiếng Việt           | Vietnamese            | [vi.omarchy.org](https://vi.omarchy.org)       |

## Pointing a new domain to a language site

A domain owner can provide the new primary address for a language while keeping ownership and registration with their current registrar. The Omarchy maintainer hosts the site in the project’s Cloudflare account. No registrar transfer is required.

### Domain owner

1. Tell the maintainer the exact domain and intended language. Disclose any existing website, email service or other use of the domain so its DNS records can be preserved.
2. Keep the domain registered and renewed in your own account. Give the maintainer the existing DNS records, including MX and TXT records used for email and verification. Do not send registrar passwords.
3. Wait for the maintainer to confirm that the Cloudflare zone contains the required records and to supply the nameservers assigned to that specific zone. Enter those exact nameservers at your registrar. Do not copy nameservers from another domain or guess their values.
4. Confirm with the maintainer that the website and any existing email service work after the change.

### Omarchy maintainer

1. Add the domain as a zone in the project’s Cloudflare account. Review the imported DNS records with the owner and preserve all required records, particularly MX and TXT records. Resolve any conflicting website records deliberately; do not discard unrelated records. Coordinate any existing DNSSEC configuration before changing nameservers.
2. Send the owner the nameservers Cloudflare assigned to this zone. After the owner applies them, wait for Cloudflare to mark the zone active.
3. Prepare the replacement `domain` value for the existing language in `src/i18n/locales.json`. Keep one primary address; do not add an alias or another edition. Build with `npm run build:locale -- <code>`, then deploy with `npm run deploy:locale -- <code> --domain`. This attaches the Worker custom domain and lets Cloudflare provision HTTPS. Do not publish the registry change to master until the new address is verified.
4. Verify DNS resolution, a valid HTTPS certificate, the intended language on the home page and a news article deep link. Check that the article path survives navigation and that canonical URLs identify the new primary address. Check existing email DNS with the owner as well.
5. Publish the registry change and rebuild/deploy the sites so the language selector and alternate-language links use the verified new address. Once the switch is confirmed, remove the previous Worker custom-domain attachment and retire the previous address rather than retaining it as an alias.

A DNS CNAME pointing an arbitrary domain at an omarchy.org hostname is not sufficient: it does not configure Worker routing or provide a certificate for that domain. Use the zone and Worker custom-domain handoff above. Nameserver changes affect the whole domain, so preserving existing DNS records is part of the handoff, not an optional cleanup step.

## Translating the manual

`bin/build-manual` renders omarchy’s English manual into `manual/` and every translation in the source’s `manual/<code>/` folders into `manual-translations/<code>/`, which the site never serves. `scripts/port_content.py` reads each of those trees into `src/i18n/<code>/manual.json`, and `src/astro/manual-chapters.ts` shows that edition’s chapters in place of the English ones. Set `manual: true` once the translated chapters exist; without a `manual.json`, that setting shows the English chapters.

Each day `.github/workflows/refresh-manual.yml` runs `bin/build-manual` against Omarchy’s latest release or the commit pinned by `bin/manual-ref`. Removing a tracked chapter stops the refresh. The deletion check excludes `manual/images/`. When `manual/` changes, the workflow builds the site, checks parity, commits the manual and generated chapter data, and starts the English deploy.

To refresh by hand, run `bin/build-manual` (optionally passing a local path to Omarchy’s `manual/` directory), then `npm run port`. The render needs Ruby with `kramdown` and `kramdown-parser-gfm` (the script installs them if missing) and ImageMagick 7’s `magick` for theme previews. Preserve commands, filenames and menu labels. Check every changed chapter against the English source. The fallback applies to the whole manual. A translated manual gets no automatic replacement for a missing or outdated chapter.

## Publish English first, translate afterward

When English component, prose or Markdown news changes land on master, the site publishes in two stages. The Pages workflow renders the Markdown and deploys English without waiting for any translations. After that deployment succeeds, the translation workflow checks out master and regenerates the English source, finds missing UI/prose keys and missing or stale news by source hash, and starts a separate GitHub Actions runner for each language with pending work. Each runner processes only that language, with the site and news queues running concurrently and up to two Muse requests per queue (four per runner). Languages without pending translations do not start a Muse runner. GitHub runs the language matrix in parallel up to the account’s runner capacity; Muse rate limits can also affect throughput. News does not wait behind site-copy translations. UI/prose batches contain at most 20 strings or 8,000 source characters (an indivisible longer HTML block remains intact). Each result must preserve HTML structure and links before it is saved; UI/prose also validates placeholders, numeric values, and command literals. Shared layout, styling, images, and code changes reach every language through the same builds without requiring translation. Runners upload only their own language changes as artifacts from the same source revision. One collection job validates and commits the combined results, so language runners never compete to push to master. Successful translations are committed by the Actions bot; failed items remain queued for the hourly retry. A newer English edit invalidates older translations automatically.

The workflow builds and deploys language sites in a separate deploy matrix capped at `LANGUAGE_DEPLOY_PARALLEL` runners (default 6). A model failure does not roll back English publication. If a language deployment fails, the hourly run retries deployment; you can also rerun failed jobs or manually dispatch the workflow. Concurrent runs are serialized; if a rebase conflicts with an editorial change, no forced push is attempted and the next run starts from current master.

Configure these repository Actions settings.

- Set the `MUSE_API_KEY` secret for the Muse provider.
- Set the `CLOUDFLARE_ACCOUNT_ID` variable and the `CLOUDFLARE_DEPLOY_API_TOKEN` secret for Worker inventory, deployment and custom domains.
- The optional `MUSE_MODEL` variable defaults to `muse-wonder-1.0`.
- Set `LANGUAGE_DEPLOY_PARALLEL` to change the deployment limit on the Namespace runners.
- For `deploy-zh-cn.yml`, set the `OMARCHY_CN_OSS_HOST` variable and the `OMARCHY_CN_ACCESS_KEY` and `OMARCHY_CN_SECRET_KEY` secrets. The build runs on pull requests too. Deployment requires the host variable and a push or manual dispatch on master.

The translation workflow checks out master and needs permission to commit translations there. Its bot commits do not trigger the English workflow again. The same run publishes the language sites and explicitly starts the mainland mirror workflow after a translation commit.

For a local catch-up, run `bin/build-news`, `npm run port`, then `npm run site:translate` and `npm run news:translate`. The Muse CLI must be installed and authenticated. `npm run site:pending` and `npm run news:pending` report remaining queues without invoking a model. Pass `-- --locale da` to either translation command to process just Danish; `--limit` is applied after language selection. Use `npm run check:translations -- --strict-site --strict-news` after a full catch-up. The manual is refreshed separately by `refresh-manual.yml`; its translations follow the same `manual-translations/` path.
