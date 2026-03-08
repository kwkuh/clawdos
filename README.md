# Jarvis.md

**AI Agents For the Masses** — Managed hosting for OpenClaw, the open-source agent runtime.

🌐 **Live at [https://jarvis.md](https://jarvis.md)**

---

## Stack

- **Frontend/API**: Next.js 14 (App Router)
- **Database**: PostgreSQL 16 (via Prisma ORM)
- **Cache/Queue**: Redis 7 + BullMQ
- **Agent Runtime**: OpenClaw (WebSocket Gateway, Protocol v3)
- **LLM Provider**: Haimaker (multi-model routing — Kimi K2.5, GPT-5.2, Claude)
- **Billing**: Polar.sh (MoR)
- **Integrations**: Composio REST API (800+ apps)
- **Deployment**: Fly.io (7 apps, Singapore region)

## Architecture

```
Browser → Fly Proxy (TLS) → Next.js App (auth, billing, UI)
                                    │ SSE stream
                              OpenClaw WS Client
                                    │ WebSocket (Fly internal)
                             OpenClaw Gateway (port 18790)
                                    │
                            Haimaker API → Kimi K2.5 / GPT / Claude
```

## Services (Fly.io)

| App | Purpose |
|-----|---------|
| `jarvis-app` | Next.js web app (public) |
| `jarvis-worker` | BullMQ background worker |
| `jarvis-openclaw` | OpenClaw agent runtime (internal) |
| `jarvis-orchestrator` | Per-user container provisioning + metrics (internal) |
| `jarvis-agents` | Shell app for on-demand user agent machines |
| `jarvis-postgres` | PostgreSQL 16 with 10GB persistent volume |
| `jarvis-redis` | Redis 7 with 3GB persistent volume |

## Pricing

| Tier | Price | Tokens |
|------|-------|--------|
| Claw | $19/mo | BYOK only |
| Pro | $49/mo | 500K managed + BYOK |
| Team | $99/mo | 2M managed + BYOK, 5 seats |

**Credit model**: 1 credit = $1. 10× markup on model cost.

## Quick Start (Local Dev)

```bash
git clone git@github.com:kwkuh/jarvis-md.git
cd jarvis-md
cp .env.example .env
# Edit .env with your secrets
docker compose up -d --build
```

## Deployment (CI/CD)

Push to `main` → GitHub Actions auto-deploys via `flyctl deploy`.

**Required GitHub Secrets**:
- `FLY_API_TOKEN` — Fly.io deploy token
- `COMPOSIO_API_KEY` — Composio integration key

**Deploy order** (dependency-aware):
1. `jarvis-openclaw`
2. `jarvis-orchestrator`
3. `jarvis-app` + `jarvis-worker`

## Setting Up Fly Secrets

```bash
# jarvis-app
flyctl secrets set \
  NEXTAUTH_SECRET="..." \
  NEXTAUTH_URL="https://jarvis.md" \
  DATABASE_URL="postgres://postgres:<pw>@jarvis-postgres.flycast:5432/jarvis" \
  REDIS_URL="redis://:<pw>@jarvis-redis.flycast:6379" \
  OPENCLAW_GATEWAY_URL="ws://jarvis-openclaw.internal:18790" \
  COMPOSIO_API_KEY="..." \
  POLAR_ACCESS_TOKEN="..." \
  POLAR_WEBHOOK_SECRET="..." \
  POLAR_ORGANIZATION_ID="55ab9ecb-900c-470b-a057-9d62fee148ec" \
  --app jarvis-app

# jarvis-worker (required for BullMQ jobs)
flyctl secrets set \
  REDIS_URL="redis://:<pw>@jarvis-redis.flycast:6379" \
  DATABASE_URL="postgres://postgres:<pw>@jarvis-postgres.flycast:5432/jarvis" \
  OPENCLAW_WS_URL="ws://jarvis-openclaw.internal:18790" \
  POLAR_ACCESS_TOKEN="..." \
  POLAR_WEBHOOK_SECRET="..." \
  POLAR_ORGANIZATION_ID="55ab9ecb-900c-470b-a057-9d62fee148ec" \
  RESEND_API_KEY="..." \
  --app jarvis-worker
```

> ⚠️ Fly.io: Secret changes require a full deploy cycle — restart alone is not enough.

## Fly.io Key Rules

- **Prisma migrations in CI**: Use `release_command = "npx prisma migrate deploy"` in `fly.toml` — SSH from GitHub Actions can't reach Fly private network
- **Next.js binding**: Must use `next start -H 0.0.0.0` so Fly proxy can reach the app
- **Persistent data**: All stateful services need Fly Volumes
- **Internal networking**: Apps communicate via `.internal` / `.flycast` DNS
- **Secret changes**: Require a full deploy cycle — not just a container restart

## Health Check

```bash
curl https://jarvis.md/api/health
# Expected: { status: ok, services: { database: ok, redis: ok, worker: ok, openclaw: ok } }
```

## Admin

Admin panel at `/admin` (restricted to configured admin emails).

Features: Command Center, User CRUD, Model Management, Analytics, System Monitoring, Master Claw (admin AI agent).

## Fallback: Linode VPS

Linode VPS (`139.162.37.109`) is kept on standby:

```bash
# Update DNS: Cloudflare A record jarvis.md → 139.162.37.109
ssh root@139.162.37.109
cd /root/jarvis-md && docker compose up -d
```

Scheduled for decommission once all Fly services are stable and OpenClaw identity is migrated to Fly Volume.

## License

Proprietary. All rights reserved.
