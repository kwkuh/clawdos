# Jarvis.md

**AI Agents For the Masses** — Managed hosting for OpenClaw, the open-source agent runtime.

## Stack

- **Frontend/API**: Next.js 14 (App Router)
- **Database**: PostgreSQL 16 (via Prisma ORM)
- **Cache**: Redis 7
- **Agent Runtime**: OpenClaw (WebSocket Gateway)
- **LLM Provider**: Haimaker (multi-model routing)
- **Reverse Proxy**: Nginx + SSL
- **Deployment**: Docker Compose (5 services)

## Quick Start

```bash
# Clone
git clone git@github.com:YOUR_USER/jarvis-md.git
cd jarvis-md

# Configure
cp .env.example .env
# Edit .env with your secrets

# Deploy
docker compose up -d --build
```

## Architecture

```
Browser → Nginx (SSL) → Next.js App (auth, billing, UI)
                          ↓ SSE stream
                        socat bridge (18790)
                          ↓ WebSocket
                        OpenClaw Gateway (18789)
                          ↓ Multi-model routing
                        Haimaker API → Claude/GPT/Kimi
```

## Services

| Service | Port | Description |
|---------|------|-------------|
| app | 3000 | Next.js web app |
| openclaw | 18789 | Agent runtime (host network) |
| db | 5432 | PostgreSQL |
| redis | 6379 | Redis cache |
| nginx | 80/443 | Reverse proxy + SSL |

## Admin

Admin panel at `/admin` (access restricted to configured emails).

Features: Command Center, User CRUD, Model Management, Analytics, System Monitoring, Settings.

## Deployment (CI/CD)

Push to `main` → GitHub Actions auto-deploys via SSH.

Required GitHub Secrets:
- `VPS_HOST` — Server IP
- `VPS_USER` — SSH username  
- `VPS_PASSWORD` — SSH password

## License

Proprietary. All rights reserved.
