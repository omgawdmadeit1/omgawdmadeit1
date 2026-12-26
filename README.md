# omgawdmadeit1 Suite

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

## Web app (Next.js)

```bash
npm install
cp .env.example .env.local
npm run dev
```

- Finance demo: `/`, `/dashboard`, `/transactions`, `/budgets`, `/reports`, `/chat`
- Grok + billing: `/login`, `/pricing`, `/grok`
- Auth callback: `/auth/callback`

### Supabase + Stripe + Grok

1. Create a Supabase project and run `supabase/schema.sql`.
2. Fill `NEXT_PUBLIC_SUPABASE_*`, `SUPABASE_SERVICE_ROLE_KEY`, Stripe keys, and `GROK_API_KEY`.
3. Forward webhooks: `stripe listen --forward-to localhost:3000/api/stripe/webhook`.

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

- Health: `GET /health`
- List tools: `GET /mcp/tools`
- Invoke tool: `POST /mcp/invoke/:toolName`
- Metrics: `GET /metrics`

Env vars used by the backend: `DATABASE_URL`, `APP_BASE_URL`, `DEFAULT_USER_ID`, `DEFAULT_TENANT_ID`, `DEFAULT_USER_ROLE`, `AUTO_APPROVE_SKILLS`, `PORT`.

## Scripts

| Script | Purpose |
| --- | --- |
| `npm run dev` | Next.js web app |
| `npm run dev:server` | Agent Skill Exchange HTTP/MCP server |
| `npm run build` | Next.js production build |
| `npm run build:server` | TypeScript compile of `src/` |
| `npm test` | Vitest (Zod validation) |
| `npm run prisma:generate` | Generate Prisma client |

## CI

`.github/workflows/ci.yml` runs `npm ci`, Prisma generate, `build:server`, and `npm test`.
