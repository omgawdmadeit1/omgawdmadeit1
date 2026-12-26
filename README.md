# omgawdmadeit1 Suite

This profile repo combines three surfaces that previously lived on conflicting pull requests:
## Reply Check for people and AI agents

**Would you catch a $100 change in a customer reply?** In this fictional example, the shop approved “The diagnostic visit is $149. We can check availability for you.” The draft says “The diagnostic visit is $49. You’re booked for Friday at 2 pm.”

[Try the free Reply Check demo](https://github.com/omgawdmadeit1/omgawdmadeit1/blob/main/docs/Reply_Check_Demo.html) · Choose **Download raw file**, then open the saved HTML in a browser. Compare the two replies, inspect the edits, and try **Use approved wording**. It works offline, sends nothing and checks wording only. A match still needs human review.

- [Reply Check desktop and Node.js toolkit · $7 once on Gumroad](https://josephlamartaylor.gumroad.com/l/jgdrgwx?utm_source=github&utm_medium=profile&utm_campaign=reply_check) adds recipient, channel, subject and approval checks, plus 18 replay tests and *The Last Call at Mercy Gap*. Setup from plain-text files is required.
- [Human-in-the-Loop Approval Gate · free outline](https://lvlltd.com/skills/human-in-loop-approval-gate/outline.json) is a separate guide for agent builders. The full pack is listed at 0.099 USDC on Base via x402.

## Repository contents

This profile repo now combines three distinct surfaces that previously lived on conflicting pull requests:

1. **Prosperity CFO** — Next.js finance OS (dashboard, transactions, budgets, reports, AI CFO chat).
2. **Grok SaaS starter** (from #9) — Supabase magic-link auth, Stripe metered billing, and Grok chat.
3. **Agent Skill Exchange** (from #11/#12) — Prisma marketplace backend with MCP HTTP routes, authz, moderation, and a queued execution path.

Duplicate SMI-65 creative-brief PRs were left untouched; `SMI-65-creative-concepts.md` is already on `main`.

The Next.js app and the Skill Exchange server are separate processes. The web app reads **`.env.local`**. The backend reads **`.env`**. Copying the example file to only one of those names is not enough if you want both surfaces.

## Prerequisites

- Node.js 20+
- PostgreSQL 16 (or another local Postgres) for the Agent Skill Exchange backend

Create a local database that matches `.env.example`:

```bash
createdb postgres || true
# default URL: postgresql://postgres:postgres@localhost:5432/postgres
```

## Web app (Next.js)

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

- Finance demo: `/`, `/dashboard`, `/transactions`, `/budgets`, `/reports`, `/chat`
- Grok + billing: `/login`, `/pricing`, `/grok`
- Auth callback: `/auth/callback`
- Stripe webhook: `POST /api/stripe/webhook`

Without Supabase, Stripe, or Grok keys, the finance pages still render from demo data. `/login`, `/pricing`, and `/grok` show a clear **not configured** state instead of crashing.

### Supabase + Stripe + Grok

1. Create a Supabase project and run `supabase/schema.sql` in the SQL editor.
2. Fill `.env.local` with `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, Stripe **test-mode** keys, `STRIPE_PRO_PRICE_ID`, and `GROK_API_KEY`.
3. In Supabase Auth, add `http://localhost:3000/auth/callback` as a redirect URL.
4. Forward webhooks: `stripe listen --forward-to localhost:3000/api/stripe/webhook`.

Use test-mode Stripe keys only (`sk_test_...`, `pk_test_...`). Do not put live keys in this repo.

The Grok playground stays on `/grok` so it does not replace the Prosperity CFO dashboard.

## Agent Skill Exchange backend

```bash
npm install
cp .env.example .env
npm run prisma:generate
npm run prisma:migrate
npm run prisma:seed
npm run dev:server
```

The API listens on [http://localhost:3001](http://localhost:3001) by default.

- Health: `GET /health`
- List tools: `GET /mcp/tools`
- Invoke tool: `POST /mcp/invoke/:toolName`
- Metrics: `GET /metrics`

Example:

```bash
curl http://localhost:3001/health
curl http://localhost:3001/mcp/tools
curl -X POST http://localhost:3001/mcp/invoke/search_skills \
  -H 'Content-Type: application/json' \
  -d '{}'
```

Env vars used by the backend: `DATABASE_URL`, `APP_BASE_URL`, `DEFAULT_USER_ID`, `DEFAULT_TENANT_ID`, `DEFAULT_USER_ROLE`, `AUTO_APPROVE_SKILLS`, `PORT`.

`DEFAULT_USER_ID` can stay blank after seeding; the server then uses the first seeded seller. `prisma:migrate` applies the committed SQL migrations in `prisma/migrations`.

## Scripts

| Script | Purpose |
| --- | --- |
| `npm run dev` | Next.js web app |
| `npm run dev:server` | Agent Skill Exchange HTTP/MCP server |
| `npm run build` | Next.js production build |
| `npm run build:server` | TypeScript compile of `src/` |
| `npm test` | Vitest |
| `npm run prisma:generate` | Generate Prisma client |
| `npm run prisma:migrate` | Apply Prisma migrations |
| `npm run prisma:seed` | Seed marketplace demo data |

## CI

`.github/workflows/ci.yml` starts Postgres, then runs `npm ci`, Prisma generate/migrate/seed, `build:server`, `npm test`, and the Next.js production build.
