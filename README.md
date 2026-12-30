<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/clawdos-hero-dark.svg" />
    <source media="(prefers-color-scheme: light)" srcset="assets/clawdos-hero-light.svg" />
    <img src="assets/clawdos-hero-light.svg" alt="ClawdOS: Open-source control plane and multi-tenant agent runtime for OpenClaw" width="100%" />
  </picture>
</p>

<p align="center">
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-blue.svg?style=flat-square" alt="MIT License" /></a>
  <a href="https://github.com/kwkuh/clawdos/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/kwkuh/clawdos/ci.yml?style=flat-square&label=CI" alt="CI" /></a>
  <img src="https://img.shields.io/badge/Next.js-14-000000?style=flat-square&logo=nextdotjs&logoColor=white" alt="Next.js 14" />
  <img src="https://img.shields.io/badge/TypeScript-5.5-3178C6?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/PostgreSQL-16-4169E1?style=flat-square&logo=postgresql&logoColor=white" alt="PostgreSQL 16" />
  <img src="https://img.shields.io/badge/OpenClaw-Protocol%20v3-ff4d4d?style=flat-square" alt="OpenClaw Protocol v3" />
</p>

<p align="center">
  <a href="#features">Features</a> ·
  <a href="#architecture">Architecture</a> ·
  <a href="#tech-stack--providers">Tech Stack</a> ·
  <a href="#quick-start-docker-compose">Quick Start</a> ·
  <a href="#local-development">Local Dev</a> ·
  <a href="#deploy-on-flyio">Fly.io</a> ·
  <a href="#environment-variables">Environment</a> ·
  <a href="#project-structure">Structure</a> ·
  <a href="#contributing">Contributing</a>
</p>

---

**ClawdOS** is an open-source, self-hosted control plane and multi-tenant agent runtime built on [OpenClaw](https://openclaw.ai). Instead of wiring authentication, per-user container orchestration, streaming chat, Telegram bots, scheduled tasks, credits, and admin dashboards from scratch, ClawdOS gives you the complete stack out of the box.

## Features

### User Workspace
- **Isolated Agent Provisioning**: Dedicated OpenClaw workspace and container volume per user via the built-in Docker/Fly orchestrator.
- **Real-Time Streaming Chat (`/chat`)**: Next.js App Router UI with Server-Sent Events (SSE), syntax-highlighted code blocks, model selector, and conversation history.
- **Persistent Memory, Skills & Schedules**: Dedicated views (`/memory`, `/skills`, `/schedules`, `/connections`, `/usage`) so users can inspect what their agent remembers and automate recurring jobs.
- **Multi-Provider LLM Routing**: Supports both managed credits and encrypted Bring-Your-Own-Key (BYOK) credentials.

### Channels & Integrations
- **Web Chat & API**: Built-in browser workspace plus authenticated API routes.
- **Telegram Bots**: Connect per-user Telegram bots via webhook plus a dedicated **Master Claw** admin bot.
- **800+ App Integrations**: Composio REST API integration for connecting Gmail, Slack, Calendar, Notion, GitHub, and more.

### Admin Command Center (`/admin`)
- Full operator console for **Users**, **Containers & Instances**, **Models & Providers**, **Prompts**, **Credits & Billing**, **Analytics**, **Activity & System Logs**, **Alerts**, **Announcements**, **Backups**, **SEO & Appearance**, and **Master Claw** management.

### Background Worker
- Dedicated **Redis + BullMQ** worker (`worker/`) handling scheduled agent tasks, usage metering, low-balance alerts, and billing webhooks.

---

## Architecture

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/clawdos-arch-dark.svg" />
    <source media="(prefers-color-scheme: light)" srcset="assets/clawdos-arch-light.svg" />
    <img src="assets/clawdos-arch-light.svg" alt="ClawdOS System Architecture" width="100%" />
  </picture>
</p>

### Docker Services

| Service | Container | Purpose |
| :--- | :--- | :--- |
| `app` | `clawdos-app` | Next.js 14 web app, Auth, Chat UI, Admin panel, and REST/SSE API (`:3000`) |
| `orchestrator` | `clawdos-orchestrator` | Per-user agent container provisioning and workspace lifecycle (`:3001`) |
| `openclaw` | `clawdos-openclaw` | OpenClaw WebSocket Gateway runtime (Protocol v3) |
| `worker` | `clawdos-worker` | BullMQ background worker for scheduled jobs, alerts, and billing webhooks |
| `db` | `clawdos-db` | PostgreSQL 16 database managed with Prisma ORM |
| `redis` | `clawdos-redis` | Redis 7 for BullMQ queues and caching |
| `nginx` | `clawdos-nginx` | Reverse proxy with TLS termination (`:80` / `:443`) |

---

## Tech Stack & Providers

### Core Stack

<table>
  <tr>
    <td align="center" width="112"><a href="https://openclaw.ai"><img src="assets/stack/openclaw.png" width="44" height="44" alt="OpenClaw" /></a><br/><strong>OpenClaw</strong><br/><sub>Agent Runtime</sub></td>
    <td align="center" width="112"><a href="https://nextjs.org"><img src="assets/stack/nextjs.png" width="44" height="44" alt="Next.js" /></a><br/><strong>Next.js 14</strong><br/><sub>App Router</sub></td>
    <td align="center" width="112"><a href="https://www.typescriptlang.org"><img src="assets/stack/typescript.png" width="44" height="44" alt="TypeScript" /></a><br/><strong>TypeScript</strong><br/><sub>Type Safety</sub></td>
    <td align="center" width="112"><a href="https://tailwindcss.com"><img src="assets/stack/tailwindcss.png" width="44" height="44" alt="Tailwind CSS" /></a><br/><strong>Tailwind</strong><br/><sub>UI Styling</sub></td>
    <td align="center" width="112"><a href="https://www.postgresql.org"><img src="assets/stack/postgresql.png" width="44" height="44" alt="PostgreSQL" /></a><br/><strong>PostgreSQL</strong><br/><sub>Database</sub></td>
    <td align="center" width="112"><a href="https://www.prisma.io"><img src="assets/stack/prisma.png" width="44" height="44" alt="Prisma" /></a><br/><strong>Prisma</strong><br/><sub>ORM</sub></td>
    <td align="center" width="112"><a href="https://redis.io"><img src="assets/stack/redis.png" width="44" height="44" alt="Redis" /></a><br/><strong>Redis</strong><br/><sub>BullMQ Queue</sub></td>
    <td align="center" width="112"><a href="https://www.docker.com"><img src="assets/stack/docker.png" width="44" height="44" alt="Docker" /></a><br/><strong>Docker</strong><br/><sub>Containers</sub></td>
  </tr>
</table>

### AI Models, Channels & Ecosystem Providers

<table>
  <tr>
    <td align="center" width="100"><a href="https://openai.com"><img src="assets/stack/openai.png" width="44" height="44" alt="OpenAI" /></a><br/><strong>OpenAI</strong><br/><sub>GPT Models</sub></td>
    <td align="center" width="100"><a href="https://www.anthropic.com"><img src="assets/stack/claude.png" width="44" height="44" alt="Claude" /></a><br/><strong>Claude</strong><br/><sub>Anthropic</sub></td>
    <td align="center" width="100"><a href="https://kimi.ai"><img src="assets/stack/kimi.png" width="44" height="44" alt="Kimi" /></a><br/><strong>Kimi</strong><br/><sub>Moonshot AI</sub></td>
    <td align="center" width="100"><a href="https://core.telegram.org/bots"><img src="assets/stack/telegram.png" width="44" height="44" alt="Telegram" /></a><br/><strong>Telegram</strong><br/><sub>Bot Channel</sub></td>
    <td align="center" width="100"><a href="https://composio.dev"><img src="assets/stack/composio.png" width="44" height="44" alt="Composio" /></a><br/><strong>Composio</strong><br/><sub>800+ Tools</sub></td>
    <td align="center" width="100"><a href="https://fly.io"><img src="assets/stack/flyio.png" width="44" height="44" alt="Fly.io" /></a><br/><strong>Fly.io</strong><br/><sub>Cloud Deploy</sub></td>
    <td align="center" width="100"><a href="https://stripe.com"><img src="assets/stack/stripe.png" width="44" height="44" alt="Stripe" /></a><br/><strong>Stripe</strong><br/><sub>Payments</sub></td>
    <td align="center" width="100"><a href="https://polar.sh"><img src="assets/stack/polar.png" width="44" height="44" alt="Polar" /></a><br/><strong>Polar</strong><br/><sub>MoR Billing</sub></td>
    <td align="center" width="100"><a href="https://resend.com"><img src="assets/stack/resend.png" width="44" height="44" alt="Resend" /></a><br/><strong>Resend</strong><br/><sub>Email</sub></td>
  </tr>
</table>

---

## Quick Start (Docker Compose)

### Prerequisites
- [Docker](https://docs.docker.com/get-docker/) and Docker Compose v2
- Node.js 20+ (only needed if running Prisma CLI locally outside Docker)
- At least 2 GB RAM (4 GB recommended when running multiple user agent containers)

### 1. Clone and configure environment

```bash
git clone https://github.com/kwkuh/clawdos.git
cd clawdos
cp .env.example .env
```

Generate required cryptographic secrets and paste them into `.env`:

```bash
# For NEXTAUTH_SECRET
openssl rand -base64 32

# For ENCRYPTION_KEY (encrypts BYOK user API keys)
openssl rand -hex 32
```

Set `SUPER_ADMIN_EMAIL` (and `NEXT_PUBLIC_ADMIN_EMAIL`) in `.env` to the email address you will sign in with to unlock `/admin`.

### 2. Boot the full stack

```bash
docker compose up -d --build
```

### 3. Run database migrations

```bash
docker compose exec app npx prisma migrate deploy
```

### 4. Verify health

```bash
curl http://localhost:3000/api/health
```

Expected response:

```json
{
  "status": "ok",
  "services": {
    "database": "ok",
    "redis": "ok"
  }
}
```

Open `http://localhost:3000` in your browser, create your account using the email configured in `SUPER_ADMIN_EMAIL`, and visit `http://localhost:3000/admin` to open the Admin Command Center.

---

## Local Development

Run PostgreSQL and Redis in Docker while developing the Next.js app and BullMQ worker natively with hot reload:

```bash
# 1. Start database and Redis only
docker compose up -d db redis

# 2. Install root dependencies and generate Prisma client
npm install
npx prisma generate
npx prisma db push

# 3. Start the Next.js dev server (http://localhost:3000)
npm run dev
```

In a second terminal, start the BullMQ background worker:

```bash
cd worker
npm install
npm run dev
```

---

## Deploy on Fly.io

ClawdOS includes ready-to-use Fly.io manifests (`fly.app.toml`, `fly.worker.toml`, `fly.openclaw.toml`, `fly.orchestrator.toml`, `fly.agents.toml`).

Deploy in dependency order:

```bash
# 1. OpenClaw Gateway
flyctl deploy -c fly.openclaw.toml

# 2. Container Orchestrator
flyctl deploy -c fly.orchestrator.toml

# 3. Web App & BullMQ Worker
flyctl deploy -c fly.app.toml
flyctl deploy -c fly.worker.toml
```

See [`DEPLOYMENT.md`](DEPLOYMENT.md) for Fly volumes, private `.internal` networking, secrets setup, and VPS reverse-proxy instructions.

---

## Environment Variables

Copy [`.env.example`](.env.example) to `.env`.

### Core & Security

| Variable | Required | Description |
| :--- | :---: | :--- |
| `DATABASE_URL` | Yes | PostgreSQL connection URI |
| `REDIS_URL` | Yes | Redis connection URI for BullMQ and cache |
| `NEXTAUTH_SECRET` | Yes | Secret used to sign NextAuth sessions |
| `NEXTAUTH_URL` | Yes | Canonical URL of your deployment (e.g. `https://clawdos.com`) |
| `NEXT_PUBLIC_APP_URL` | Yes | Public app URL exposed to the client |
| `ENCRYPTION_KEY` | Yes | 32-byte hex key for encrypting stored BYOK API keys |
| `SUPER_ADMIN_EMAIL` | Yes | Email granted super-admin access to `/admin` |
| `NEXT_PUBLIC_ADMIN_EMAIL` | No | Shows the Admin shortcut in the sidebar for that email |
| `OPENCLAW_GATEWAY_URL` | Yes | WebSocket URL of the OpenClaw Gateway (`ws://openclaw:18789`) |
| `OPENCLAW_GATEWAY_TOKEN` | Yes | Shared auth token for the OpenClaw Gateway |

### OAuth, Billing & Integrations (Optional)

| Variable | Purpose |
| :--- | :--- |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | Google OAuth sign-in |
| `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET` | GitHub OAuth sign-in |
| `COMPOSIO_API_KEY` | Enables 800+ external app integrations |
| `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | Stripe checkout and webhooks |
| `POLAR_ACCESS_TOKEN`, `POLAR_WEBHOOK_SECRET`, `POLAR_ORGANIZATION_ID` | Polar.sh billing and subscription tiers |
| `RESEND_API_KEY` | Transactional emails and low-balance notifications |

---

## Project Structure

```text
clawdos/
├── assets/                   # Pixel-art lobster icon, hero banners & architecture SVGs
├── docker/
│   └── orchestrator/         # Per-user container provisioning service
├── nginx/                    # Reverse proxy configuration
├── openclaw/                 # OpenClaw gateway container config & workspace template
├── openclaw-workspace/       # Default agent workspace & SOUL.md
├── prisma/                   # Prisma schema & PostgreSQL migrations
├── scripts/                  # Migration helpers & visual asset generator
├── src/
│   ├── app/
│   │   ├── (admin)/admin/    # Admin Command Center (users, containers, billing, logs, models)
│   │   ├── (chat)/           # User workspace (chat, memory, skills, schedules, billing)
│   │   └── api/              # REST, SSE chat, provisioning, Telegram & admin APIs
│   ├── components/           # Shared UI, chat shell & admin sidebar components
│   └── lib/                  # Auth, Prisma, OpenClaw WS client, provisioning & Telegram
├── worker/                   # BullMQ background worker (cron, alerts, webhooks)
├── docker-compose.yml        # Full 7-service self-hosted stack
└── fly.*.toml                # Fly.io multi-app deployment manifests
```

---

## Key API Endpoints

| Method & Path | Description |
| :--- | :--- |
| `GET /api/health` | Health probe for database, Redis, worker, and OpenClaw gateway |
| `POST /api/chat` | SSE streaming chat endpoint routed to the user's OpenClaw workspace |
| `POST /api/provision` | Provisions a new isolated agent container for the signed-in user |
| `POST /api/telegram/webhook` | Incoming Telegram webhook handler for user bots |
| `POST /api/master-claw/webhook` | Incoming webhook for the admin Master Claw Telegram bot |
| `GET /api/admin/overview` | Aggregated platform metrics for `/admin` |

---

## Troubleshooting

- **`PrismaClient` out of sync after pulling updates**: Run `npx prisma generate && npx prisma migrate deploy`.
- **Orchestrator cannot spawn containers**: Ensure `/var/run/docker.sock` is mounted and readable by the `clawdos-orchestrator` container.
- **Cannot access `/admin`**: Verify `SUPER_ADMIN_EMAIL` matches your signed-in account email and restart the `app` container so Next.js picks up the updated `.env`.
- **WebSocket connection refused to OpenClaw**: Check that `OPENCLAW_GATEWAY_URL` matches the exposed gateway port (`18789` inside Docker network or `18790` on host/Fly internal) and that `OPENCLAW_GATEWAY_TOKEN` matches on both sides.

---

## Contributing

Contributions, issues, and feature requests are welcome.

1. Fork the repository and create your branch from `main` (`git checkout -b feat/your-feature`).
2. Keep changes focused and run `npx tsc --noEmit` before opening a pull request.
3. Open a Pull Request describing what changed and why.

## License

Released under the [MIT License](LICENSE). Built by [Kukuh Laksana](https://github.com/kwkuh).
