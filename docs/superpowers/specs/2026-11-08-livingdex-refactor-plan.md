# LivingDexTracker — Full Refactor Plan

Date: 2026-11-08
Status: Approved
Branch: `nuxt-refactor`

## 1. Goals and locked decisions

- Start from the old `package.json`, not the stashed upgrade. Leave both git stashes untouched.
- Upgrade all dependencies to current compatible versions.
- Move deployment from NuxtHub to **Void** (`void` package, void.cloud) on Cloudflare.
- Use **TypeScript `^6.0.2`**; TypeScript 7 breaks `vue-tsc`/`nuxi typecheck`.
- Replace public Pokédex JSON/sprites with the **homedex API** (`https://homedex.danyalwe.me`), proxied and cached through Nitro + Void KV.
- Keep game JSON and game sprites: Conquest, Quest, Magikarp Jump.
- Fresh D1 migration history; no production data to preserve.
- Production hostname: `https://livingdex.danyalwe.me`; worker name `livingdex-tracker`.
- Keep `@nuxtjs/seo`, `nuxt-security`, `nuxt-vitalizer`, `@compodium/nuxt`, and `@nuxt/content`.
- Wire Terms/Privacy through Nuxt Content, draft English Privacy, fall back to English for missing locales.
- Keep the pagespeed badge/job, updated to the new URL.
- Tests: unit + mocked server-route logic, no component/E2E tests.
- CI: PRs run lint/typecheck/test; `main` also deploys through Void.
- `/boxes` stays a stub; per-user tracking is a follow-up design.

## 2. Dependencies

Update the manifest directly to current versions:

- Core: `nuxt ^4.6.4`, `@nuxt/ui ^4.12.0`, `@nuxtjs/i18n ^10.6.0`, `@nuxtjs/seo ^6.0.1`, `@nuxt/content ^3.16.2`, `@vueuse/core` + `@vueuse/nuxt ^15.0.0`, `pinia ^4.1.0`, `@pinia/nuxt ^1.0.3`, `better-auth ^1.7.18`, `drizzle-orm ^0.45.4`, `motion-v ^2.11.1`, `nuxt-security ^2.7.0`, `nuxt-vitalizer ^3.0.0`, `zod ^4.6.7`, `@iconify-json/tabler ^1.2.43`, `@tailwindcss/typography ^0.5.20`.
- Tooling: `void ^1.6.2`, `vite ^8.3.5` (Void peer), `typescript ^6.0.2`, `vue-tsc ^3.3.14`, `vitest ^5.1.0`, `eslint ^10.14.0`, `@antfu/eslint-config ^10.0.0`, `@nuxt/eslint ^1.17.0`, `eslint-plugin-format ^2.0.1`, `@prettier/plugin-xml ^3.4.2`, `changelogen ^0.6.2`, `unlighthouse ^0.19.1`, `playwright-core ^1.65.0`, `@compodium/nuxt 0.1.0-beta.14`, `auth ^1.7.18` (Better Auth CLI).
- Declare currently-hidden direct imports: `reka-ui ^2.11.0`, `defu ^6.1.4`, and `@nuxt/schema ^4.6.4` as a dev dependency.

Remove dead/decommissioned packages and modules:

- `@nuxthub/core`, `nuxt-lodash`, `lodash`, `@types/lodash`, `nuxt-zod-i18n`, `@nuxt/image`, `sharp`, `@nuxt/scripts`, `@formkit/auto-animate`, `magic-regexp/nuxt`, `scule`, `@atinux/kysely-d1`, `better-sqlite3`, `@nuxt/test-utils`, `@vue/test-utils`, `happy-dom`, `@vitest/ui`, `@vueuse/components`, `@vueuse/integrations`, `@vueuse/router`, `wrangler`, `drizzle-kit`.
- Remove their module/config blocks and dead imports.

## 3. Void and Cloudflare foundation

Add:

- **`void.config.ts`**
  - `database: { casing: 'snake_case' }`
  - `email: { from: 'LivingDex <noreply@mail.danyalwe.me>' }`
  - `worker: { compatibility_date: '2026-11-08', compatibility_flags: ['nodejs_compat', 'nodejs_als'] }`
  - `cloudflare: { name: 'livingdex-tracker', routes: [{ pattern: 'livingdex.danyalwe.me', custom_domain: true }] }`
- **`env.ts`** using `defineEnv` from `void/env`
  - `BETTER_AUTH_URL`, `BETTER_AUTH_SECRET`
  - `GOOGLE_*`, `FACEBOOK_*`, `MICROSOFT_*` OAuth pairs
  - `HOMEDEX_API_URL` with default `https://homedex.danyalwe.me`
- **`nuxt.config.ts`**
  - `alias['@schema'] = resolve(import.meta.dirname, 'db/schema.ts')`
  - `nitro.preset = 'cloudflare_module'`
  - `nitro.modules = ['void/nitro']`
  - `nitro.cloudflare.dev.configPath = './.void-wrangler.jsonc'`
  - `vite.plugins = [voidPlugin()]`
  - `compatibilityDate = '2026-11-08'`
  - `content.database = { type: 'd1', bindingName: 'DB' }`
  - `content.experimental.sqliteConnector = 'native'`
  - Remove `hub`, `lodash`, `zodI18n`, removed modules, `sharp` external, `/img/**` and `/_ipx/**` rules.
  - Add `site` URL/name and set i18n `baseUrl` to the production URL.
- **`.gitignore`**: add `.void`, `.void-wrangler.jsonc`, `.wrangler`, `.dev.vars`, `dist`; keep `.env` ignored.
- **Scripts**: `dev`, `build`, `preview`, `postinstall`, `clean`, `typecheck`, `auth:generate`, `db:generate`, `db:migrate`, `db:push`, `db:status`, `deploy`, `changelog`, `lighthouse`, `ci`, `test`, `test:watch`, `lint`, `lint:fix`.
- Add `void/env` to TypeScript types.

## 4. Database

- Replace `server/database/*`, `server/utils/drizzle.ts`, and `drizzle.config.ts` with:
  - `db/schema.ts` (barrel)
  - `db/schema/auth.ts` (Better Auth generated)
  - `db/schema/pokedex.ts`
- Use `db` from `void/db` and schema from `@schema`.
- Generate Better Auth 1.7 schema with `bunx auth@1.7 generate --config server/utils/auth.config.ts --output db/schema/auth.ts --adapter drizzle --dialect sqlite -y`.
- **Drop `usePlural: true`** and use singular table names (`user`, `session`, `account`, `verification`); update the `pokedex.userId` FK to `user.id`.
- Generate a fresh migration with `void db generate`; delete the old `server/database/migrations`.
- Confirm Nuxt Content can share the `DB` binding; its tables are created lazily and do not conflict with Void/Drizzle migrations.
- Commit `void.config.ts` and `void.lock.json`; do not commit generated `.void-wrangler.jsonc`.

## 5. Auth and email

- Split config:
  - `server/utils/auth.config.ts`: CLI-safe `authOptions` plus a minimal `auth` instance, no `void/env` imports.
  - `server/utils/auth.ts`: real runtime auth using `drizzleAdapter(db, { provider: 'sqlite', schema })`, `env`, KV, and email.
- **KV secondary storage** via `void/kv`:
  - `get` -> `kv.get<string>(...)`
  - `set` -> `kv.put(key, value, { ttl })`
  - `delete` -> `kv.delete(...)`
- **Password reset** through Cloudflare Email Sending:
  - `sendResetPassword` calls `sendEmail` from `void/email`; remove the `console.log`.
  - Add `resetPasswordTokenExpiresIn`, `revokeSessionsOnPasswordReset: true`.
  - Rewrite `app/pages/(auth)/forgot.vue` to call `authClient.requestPasswordReset`.
  - Add `app/pages/reset-password.vue` reading `route.query.token` and calling `authClient.resetPassword`.
  - Keep the Better Auth `/reset-password/:token` server redirect; the app page is query-token based.
- Harden auth:
  - `secret` and `baseURL` from `void/env`
  - `trustedOrigins: [env.BETTER_AUTH_URL]`
  - rate limits on sign-in/sign-up/reset endpoints
  - keep account linking and cookie cache
  - remove plaintext-token logging
- Add `useAuth` wrappers for forgot/reset and update the auth UI/i18n.

## 6. Pokédex refactor

- Delete:
  - `server/api/pokemon/pokemon_all.json`
  - `server/api/pokemon/pokemon_original.json`
  - `server/api/pokemon/all.get.ts`
  - `server/api/pokemon/originals.get.ts`
  - `public/sprites/gen9`
  - `public/sprites/webps`
- Keep:
  - `server/api/games/*.json` and game routes
  - `public/sprites/pokemon_conquest`
  - `public/sprites/pokemon_quest`
  - `public/sprites/magikarp_jump`
- Add:
  - `shared/utils/pokedex.ts` with pure mapping functions:
    - homedex species -> `PokedexEntry`
    - homedex detail/forms -> `PokedexDetail`
    - locale fallback to English
  - `server/api/pokedex.get.ts`: aggregate 1025 species with 11 calls (`limit=100`), cache in Void KV for 7 days.
  - `server/api/pokedex/[ndex].get.ts`: detail + forms cache per ndex.
  - Cache keys include locale; optionally include homedex `dataVersion` from `/v1/meta`.
- Update `shared/utils/interfaces.ts`:
  - `PokedexEntry`, `PokedexForm`, `PokedexDetail`
  - keep `MagikarpJump`, `ConquestPokemon`, `QuestPokemon`
  - remove obsolete `BasePokemon`/`FullPokemon` where possible.
- Update `pokedex.vue`: fetch `/api/pokedex?locale=...`, group by generation with `Object.groupBy`, search localized names.
- Update `PokemonBox.vue`: accept absolute homedex sprite URLs, keep local `folder`/`suffix` support for game pages.
- Update `PokemonCard.vue`: fetch detail, show localized data, types, flags, and all forms with sprites/shiny sprites.
- Replace `_GroupBy` in `magikarp-jump.vue` with native grouping; update game pages only as needed.
- Add homedex attribution (CC BY-NC-SA 2.5) in README/footer.

## 7. Content, legal pages, i18n, UI

- Keep `@nuxt/content`; add `privacy_en.md`; keep `terms_en.md` and `terms_it.md`.
- Rewrite `privacy.vue` and `terms.vue` to render Content collections with English fallback.
- Add missing i18n keys for forms, types, password reset, legal titles, and errors in `en-GB`, `it-IT`, `es-ES`, `fr-FR`, `de-DE`.
- Update Zod schemas to Zod 4 factory functions:
  - `makeSignUpSchema(t)`, `makeSignInSchema(t)`, `makeForgotPasswordSchema(t)`, `makeResetPasswordSchema(t)`.
- Audit `app/app.config.ts` for Nuxt UI v4; current v3-style colors/slots are expected to remain compatible.
- Remove `nuxt-lodash`, `zodI18n`, and obsolete i18n experimental options.
- Fix `app/layouts/default.vue` Twitter image from missing `/logo_squared.webp` to `/logo.webp`.
- Remove verified-unused public images (`dany.png`, `fede.jpg`, `luxio.webp`, unused icon folders) unless you object.
- Leave `boxes.vue`, `faqs.vue`, `guide.vue`, `contacts.vue` as stubs unless requested otherwise.

## 8. Tests

Add `vitest.config.ts` and:

- `test/schemas.test.ts` — valid/invalid auth inputs and translated errors.
- `test/pokedex-mapper.test.ts` — list/detail mapping, forms, locale fallback.
- `test/auth-redirect.test.ts` — guarded/public route redirect behavior.
- `test/pokedex-route.test.ts` — mocked upstream + KV: 11 calls on cold cache, 0 on warm cache; detail cache.

No component/E2E tests. Remove `@nuxt/test-utils`, `@vue/test-utils`, `happy-dom`, `@vitest/ui`.

## 9. CI/CD

Rewrite `.github/workflows/nuxthub.yml` as `.github/workflows/ci.yml`:

- **PR**: checkout, setup Bun, `bun install --frozen-lockfile`, `bunx void prepare`, `bun run lint`, `bun run typecheck`, `bun run test`.
- **Push to main**: the same checks, then `bunx void deploy --platform cloudflare --require-email` with `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`.
- **Pagespeed job**: keep `lowlighter/metrics`, update URL to `https://livingdex.danyalwe.me`, keep `PAGESPEED_TOKEN`.
- Remove `nuxt-hub/action`.
- Update the `lighthouse` script URL.
- Document local prerequisites: `void auth login`, `void cloudflare login`, `void email setup --platform cloudflare`, `void secret put` for app secrets, then commit `void.lock.json`.

## 10. Docs and hygiene

- Rewrite README: stack, prerequisites, local setup, env/secrets, DB commands, Void deploy, Email Sending, domain setup, homedex attribution, roadmap.
- Update `.env.example` for the new env schema.
- Remove stale `drizzle.config.ts`, old migrations, and NuxtHub references.
- Add generated files to ESLint ignores (`.void`, migrations, generated auth schema).
- Do not touch the existing stashes.

## 11. Execution order

1. Upgrade manifest/dependencies; install; baseline lint/typecheck.
2. Add Void/env/Nuxt config and Cloudflare preset.
3. Rebuild DB schema and migrations; Better Auth generation.
4. Rewrite auth, KV storage, email reset, forgot/reset pages.
5. Add Pokédex proxy/cache and rewrite Pokédex UI.
6. Wire legal content, i18n, UI cleanup, asset removal.
7. Add tests; make all checks pass.
8. Rewrite CI, README, env example; final cleanup.
9. Verify: `bun install`, `bunx void prepare`, `bun run lint`, `bun run typecheck`, `bun run test`, `bun run build`, `void db generate`, `void env check`, local smoke test.
10. Deployment is manual/credentialed: `void deploy --platform cloudflare --require-email`; then verify the domain and email.

## 12. Assumptions and risks to confirm

- `danyalwe.me` is in the same Cloudflare account; Workers Paid and Email Sending onboarding are available.
- Better Auth 1.7 generated schema may need small manual adjustments; we regenerate rather than preserve old migrations.
- Nuxt Content D1 sharing is verified, but we validate locally and in the first deploy.
- Nuxt UI v4 migration should be low-touch; any slot/theme breakage gets fixed during the audit.
- `Object.groupBy` is acceptable for the browser targets; if not, use a tiny local helper.
- No production data must be preserved.
