# 🚀 ClawdOS — Self-Hosted Deployment Guide

**Migration Date:** 2026-03-26  
**From:** fly.io (7 apps, Singapore)  
**To:** Self-hosted VPS (Server 1 - claw)  
**Domain:** hostclawdos.com

---

## 📊 Architecture

### Stack:
- **Frontend/API:** Next.js 14 (App Router)
- **Database:** PostgreSQL 16 (via Prisma ORM)
- **Cache/Queue:** Redis 7 + BullMQ
- **Agent Runtime:** OpenClaw (WebSocket Gateway)
- **LLM Provider:** Haimaker (multi-model routing)
- **Billing:** Polar.sh (MoR)
- **Integrations:** Composio REST API

### Docker Services:
```yaml
- clawdos-app (Next.js, port 3000)
- clawdos-orchestrator (Container provisioning)
- clawdos-openclaw (OpenClaw runtime)
- clawdos-worker (BullMQ background jobs)
- clawdos-db (PostgreSQL 16)
- clawdos-redis (Redis 7)
- clawdos-nginx (Reverse proxy, port 80/443)
```

---

## 🛠️ Quick Start

### 1. Clone & Setup

```bash
git clone https://github.com/kwkuh/clawdos.git
cd clawdos
cp .env.example .env
```

### 2. Configure Environment

Edit `.env` with your secrets:

```env
# Required
NEXTAUTH_SECRET=<generate: openssl rand -base64 32>
ENCRYPTION_KEY=<generate: openssl rand -hex 32>
DATABASE_URL=postgresql://clawdos:clawdos-secure-2026@db:5432/clawdosmd
REDIS_URL=redis://redis:6379
OPENCLAW_GATEWAY_URL=ws://openclaw:18789

# Optional (for full features)
POLAR_ACCESS_TOKEN=
COMPOSIO_API_KEY=
RESEND_API_KEY=
GOOGLE_CLIENT_ID=
GITHUB_CLIENT_ID=
```

### 3. Deploy with Docker Compose

```bash
# Build and start all services
docker-compose up -d --build

# Check status
docker-compose ps

# View logs
docker-compose logs -f app
```

### 4. Verify Deployment

```bash
# Health check
curl http://localhost:3000/api/health

# Expected:
# {"status":"ok","services":{"database":{"ok":true},"redis":{"ok":true},"worker":{"ok":true},"openclaw":{"ok":true}}}
```

---

## 🌐 Domain Setup

### DNS Configuration:

```
Type: A
Name: @
Value: <YOUR_VPS_IP>

Type: A
Name: www
Value: <YOUR_VPS_IP>
```

### SSL Certificate (Certbot):

```bash
# Run certbot
docker-compose run --rm certbot certonly --webroot \
  -w /var/www/certbot \
  -d hostclawdos.com \
  -d www.hostclawdos.com

# Restart nginx
docker-compose restart nginx
```

---

## 📦 Migration from fly.io

### 1. Backup Database

```bash
# From fly.io
flyctl postgres dump -a clawdos-postgres -o clawdos-backup.sql
```

### 2. Upload Backup

```bash
scp clawdos-backup.sql root@<VPS_IP>:/opt/clawdos/
```

### 3. Restore Database

```bash
# On VPS
docker cp clawdos-backup.sql clawdos-db:/tmp/
docker exec -it clawdos-db psql -U clawdos -d clawdosmd -f /tmp/clawdos-backup.sql
```

### 4. Update Environment

Copy secrets from fly.io:

```bash
flyctl secrets list -a clawdos-app
flyctl secrets list -a clawdos-worker
```

Update `.env` with:
- POLAR_ACCESS_TOKEN
- POLAR_WEBHOOK_SECRET
- COMPOSIO_API_KEY
- RESEND_API_KEY
- etc.

### 5. Restart Services

```bash
docker-compose restart app worker
```

---

## 🔧 Maintenance

### View Logs:

```bash
# All services
docker-compose logs -f

# Specific service
docker-compose logs -f app
```

### Restart Services:

```bash
# Single service
docker-compose restart app

# All services
docker-compose restart
```

### Backup Database:

```bash
docker exec clawdos-db pg_dump -U clawdos clawdosmd > backup-$(date +%Y%m%d).sql
```

### Update Deployment:

```bash
# Pull latest changes
git pull origin main

# Rebuild and restart
docker-compose up -d --build
```

---

## 📊 Server Specs (Reference)

**Server 1 (claw):**
- IP: 5.223.54.244
- CPU: 2 cores
- RAM: 3.7 GB
- Storage: 75 GB SSD
- OS: Ubuntu 24.04

**Resource Usage:**
- ClawdOS Stack: ~15-16 GB storage
- RAM: ~1-2 GB
- CPU: Low-Medium load

---

## 🆘 Troubleshooting

### Port Conflict:

```bash
# Check what's using port 3000
ss -tlnp | grep 3000

# Kill conflicting process
kill <PID>

# Restart app
docker-compose restart app
```

### Database Connection Error:

```bash
# Check db is healthy
docker-compose ps db

# View db logs
docker-compose logs db

# Test connection
docker exec clawdos-db pg_isready -U clawdos -d clawdosmd
```

### Redis Connection Error:

```bash
# Check redis is healthy
docker-compose ps redis

# Test connection
docker exec clawdos-redis redis-cli ping
```

---

## 📝 Notes

- **Persistent Data:** PostgreSQL and Redis use Docker volumes
- **Internal Networking:** Services communicate via Docker network `clawdos-net`
- **Health Checks:** DB and Redis have health checks configured
- **Auto-Restart:** All services set to `restart: unless-stopped`

---

**Part of KULA Ecosystem** · PT. Kula Karya Laksana · Batang, Jawa Tengah, Indonesia 🇮🇩
