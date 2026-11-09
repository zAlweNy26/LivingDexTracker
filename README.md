# LivingDex Tracker

![Score](./pagespeed.svg)

Track every Pokémon you have caught, from the original 151 to the latest generations, including regional forms, gender differences, and shiny variants.

Design, Programming and Technical Lead by [zAlweNy26](https://github.com/zAlweNy26) 🐈
Idea and Creative Lead by [FedeDC512](https://github.com/FedeDC512) 🦎

## Stack

- [Nuxt 4](https://nuxt.com) with server-side rendering
- [Nuxt UI 4](https://ui.nuxt.com) and Tailwind CSS 4
- [Better Auth](https://better-auth.com) with email/password and social login
- [Void](https://void.cloud) for Cloudflare Workers, D1, KV, and email delivery
- [Homedex](https://homedex.danyalwe.me/docs) as the public Pokémon data source, consumed through a generated OpenAPI client

## Setup

Install dependencies:

```bash
bun install
```

Create a local `.env` with the required values. Void reads local values from this file only:

```bash
BETTER_AUTH_URL=http://localhost:3000
BETTER_AUTH_SECRET=replace-me
NUXT_APP_SECRET=replace-me
HOMEDEX_API_URL=https://homedex.danyalwe.me
```

Optional social login providers use `GOOGLE_CLIENT_ID`/`GOOGLE_CLIENT_SECRET`, `FACEBOOK_CLIENT_ID`/`FACEBOOK_CLIENT_SECRET`, and `MICROSOFT_CLIENT_ID`/`MICROSOFT_CLIENT_SECRET`.

Generate the Cloudflare development config and local database:

```bash
bun run prepare:void
bun run db:push
```

## Development

Start the development server on `http://localhost:3000`:

```bash
bun run dev
```

## Database

The database is a Cloudflare D1 database managed by Void and Drizzle ORM.

```bash
bun run db:generate   # generate a migration from db/schema
bun run db:migrate    # apply migrations locally
bun run db:push       # push the schema to the local database
bun run db:status     # show migration status
```

Regenerate the Better Auth tables after changing the auth config:

```bash
bun run auth:generate
```

## Deployment

Authenticate with Cloudflare and Void once:

```bash
bunx void auth login
bunx void cloudflare login
```

Set the server secrets in Cloudflare:

```bash
bunx void secret put BETTER_AUTH_URL
bunx void secret put BETTER_AUTH_SECRET
bunx void secret put NUXT_APP_SECRET
```

Enable Cloudflare Email Sending for password reset emails. This requires the Workers Paid plan and a mail subdomain, and only needs to be run once from a machine logged in to Cloudflare:

```bash
bunx void email setup --platform cloudflare
```

Deploy:

```bash
bun run deploy
```

After the first successful deploy, commit `void.lock.json` so CI and future deploys reuse the provisioned resources.

The production deployment is available at <https://livingdex.danyalwe.me>.

The CI workflow runs lint, typecheck, and tests on every pull request. Pushes to `main` sync the production secrets and deploy automatically when the repository secrets `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`, `BETTER_AUTH_SECRET`, `NUXT_APP_SECRET`, and `PAGESPEED_TOKEN` are configured.

## Features

- Pokédex for all 1025 species with forms and shiny variants
- Generation and game availability filters
- Other games: Pokémon Quest, Magikarp Jump, and Pokémon Conquest
- Account to save progress
- English and Italian translations, with English fallback for other languages

## Data attribution

Pokémon names, sprites, and related data are property of Nintendo, Creatures Inc., and GAME FREAK inc.

Pokémon data is provided by [Homedex](https://homedex.danyalwe.me/docs) under the [CC BY-NC-SA 2.5](https://creativecommons.org/licenses/by-nc-sa/2.5/) licence. LivingDex Tracker is a non-commercial fan project and is not affiliated with The Pokémon Company.

## License

MIT
