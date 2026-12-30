<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/clawdos-hero-dark.svg" />
    <source media="(prefers-color-scheme: light)" srcset="assets/clawdos-hero-light.svg" />
    <img src="assets/clawdos-hero-light.svg" alt="ClawdOS: Open-source control plane and multi-tenant agent runtime for OpenClaw" width="100%" />
  </picture>
</p>

Run your own AI agent hosting platform on [OpenClaw](https://openclaw.ai) with per-user isolated agent workspaces, real-time streaming chat, Telegram and Web channels, scheduled jobs, persistent memory, tool integrations, credits and billing, and a full admin command center.

---

## Architecture

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/clawdos-arch-dark.svg" />
    <source media="(prefers-color-scheme: light)" srcset="assets/clawdos-arch-light.svg" />
    <img src="assets/clawdos-arch-light.svg" alt="ClawdOS System Architecture" width="100%" />
  </picture>
</p>

## What is included

- **Multi-tenant Agent Provisioning**: Spin up isolated OpenClaw agent instances per user with dedicated workspaces and persistent memory.
- **Streaming Chat & Memory UI**: Next.js App Router chat interface with SSE streaming, conversation history, skills, schedules, and model switching.
- **Channels**: Built-in Web chat, Telegram bot integration, and Master Claw admin bot.
- **Admin Command Center (`/admin`)**: Manage users, containers, models, providers, prompts, credits, billing, logs, backups, announcements, and system health.
- **Background Worker**: Redis + BullMQ worker for async jobs, usage metering, low-balance alerts, and billing webhooks.
- **Tool Integrations**: Ready for 800+ external app connections via Composio REST API and multi-provider LLM routing (BYOK or managed credits).

## Tech Stack

- **Web & API**: Next.js 14 (App Router), TypeScript, Tailwind CSS, NextAuth
- **Database**: PostgreSQL 16 + Prisma ORM
- **Queue & Cache**: Redis 7 + BullMQ
- **Agent Runtime**: OpenClaw WebSocket Gateway (Protocol v3)
- **Deployment**: Docker Compose or Fly.io (`fly.*.toml` configs included)

## Quick Start (Docker Compose)

```bash
git clone https://github.com/kwkuh/clawdos.git
cd clawdos
cp .env.example .env
# Fill in NEXTAUTH_SECRET, DATABASE_URL, REDIS_URL, SUPER_ADMIN_EMAIL, and your LLM keys
docker compose up -d --build
```

Run database migrations after Postgres is up:

```bash
npx prisma migrate deploy
```

Health check:

```bash
curl http://localhost:3000/api/health
```

## Environment Variables

See [`.env.example`](.env.example) for the complete list. Key variables:

| Variable | Purpose |
| :--- | :--- |
| `DATABASE_URL` | PostgreSQL connection string |
| `REDIS_URL` | Redis connection string for BullMQ and sessions |
| `NEXTAUTH_SECRET` | Random secret for NextAuth session encryption |
| `NEXTAUTH_URL` | Public URL of your ClawdOS instance (e.g. `https://clawdos.com`) |
| `SUPER_ADMIN_EMAIL` | Admin email allowed to access `/admin` |
| `OPENCLAW_GATEWAY_URL` | WebSocket URL of the OpenClaw gateway |

For multi-service production deployment (Fly.io or VPS), see [`DEPLOYMENT.md`](DEPLOYMENT.md).

## License

[MIT](LICENSE)
