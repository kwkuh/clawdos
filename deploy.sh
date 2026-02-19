#!/bin/bash
set -euo pipefail

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
CYAN='\033[0;36m'
NC='\033[0m'

echo -e "${CYAN}"
echo "╔══════════════════════════════════════════╗"
echo "║  🚀 Jarvis.md Deploy Script             ║"
echo "║  v0.2.0 — OpenClaw Backend Edition       ║"
echo "╚══════════════════════════════════════════╝"
echo -e "${NC}"

# [1] Check requirements
echo -e "${YELLOW}[1/8] Checking requirements...${NC}"
command -v docker >/dev/null 2>&1 || {
    echo -e "${RED}Docker not found. Installing...${NC}"
    curl -fsSL https://get.docker.com | sh
    sudo usermod -aG docker $USER
    echo -e "${GREEN}Docker installed. Please log out and back in, then re-run.${NC}"
    exit 1
}
command -v docker compose >/dev/null 2>&1 || {
    sudo apt-get update && sudo apt-get install -y docker-compose-plugin
}

# [2] Environment setup
echo -e "${YELLOW}[2/8] Setting up environment...${NC}"
if [ ! -f .env ]; then
    cp .env.example .env
    NEXTAUTH_SECRET=$(openssl rand -base64 32)
    ENCRYPTION_KEY=$(openssl rand -hex 32)
    DB_PASSWORD=$(openssl rand -base64 24 | tr -dc 'a-zA-Z0-9' | head -c 24)
    GATEWAY_TOKEN=$(openssl rand -hex 32)

    sed -i "s|generate-with-openssl-rand-base64-32|${NEXTAUTH_SECRET}|g" .env
    sed -i "s|ENCRYPTION_KEY=|ENCRYPTION_KEY=${ENCRYPTION_KEY}|g" .env
    sed -i "s|your-secure-password|${DB_PASSWORD}|g" .env
    sed -i "s|JARVIS_GATEWAY_TOKEN_REPLACE_ME|${GATEWAY_TOKEN}|g" .env

    # Also update OpenClaw config with the gateway token
    sed -i "s|JARVIS_GATEWAY_TOKEN_REPLACE_ME|${GATEWAY_TOKEN}|g" openclaw/openclaw.json

    echo -e "${GREEN}✅ .env created with auto-generated secrets${NC}"
    echo -e "${YELLOW}⚠️  Edit .env to add: OAuth credentials + Stripe keys + LLM API keys${NC}"
else
    echo -e "${GREEN}✅ .env already exists${NC}"
fi

# [3] SSL placeholder
echo -e "${YELLOW}[3/8] Setting up SSL...${NC}"
mkdir -p nginx/ssl
if [ ! -f nginx/ssl/fullchain.pem ]; then
    openssl req -x509 -nodes -days 30 -newkey rsa:2048 \
        -keyout nginx/ssl/privkey.pem \
        -out nginx/ssl/fullchain.pem \
        -subj "/CN=jarvis.md" 2>/dev/null
    echo -e "${GREEN}✅ Self-signed cert created${NC}"
fi

# [4] OpenClaw workspace
echo -e "${YELLOW}[4/8] Setting up OpenClaw workspace...${NC}"
mkdir -p openclaw/workspace
if [ ! -f openclaw/workspace/AGENTS.md ]; then
    echo "OpenClaw workspace already configured"
fi
echo -e "${GREEN}✅ OpenClaw workspace ready${NC}"

# [5] Build
echo -e "${YELLOW}[5/8] Building containers...${NC}"
docker compose build --no-cache

# [6] Start
echo -e "${YELLOW}[6/8] Starting services...${NC}"
docker compose up -d

# [7] Database migration
echo -e "${YELLOW}[7/8] Running database migrations...${NC}"
sleep 8
docker compose exec app npx prisma db push --accept-data-loss 2>/dev/null || {
    echo -e "${YELLOW}Retrying in 10s...${NC}"
    sleep 10
    docker compose exec app npx prisma db push --accept-data-loss
}
echo -e "${GREEN}✅ Database schema applied${NC}"

# [8] Health check
echo -e "${YELLOW}[8/8] Health check...${NC}"
sleep 3

# Check OpenClaw Gateway
if curl -sf http://localhost:18789/health > /dev/null 2>&1; then
    echo -e "${GREEN}✅ OpenClaw Gateway: HEALTHY${NC}"
else
    echo -e "${YELLOW}⚠️  OpenClaw Gateway: starting (may take 30s for npm install)${NC}"
fi

# Check Next.js app
if curl -sf http://localhost:3000 > /dev/null 2>&1; then
    echo -e "${GREEN}✅ Jarvis.md App: HEALTHY${NC}"
else
    echo -e "${YELLOW}⚠️  Jarvis.md App: starting up...${NC}"
fi

echo ""
echo -e "${GREEN}╔══════════════════════════════════════════╗"
echo -e "║     ✅ Jarvis.md is LIVE!                ║"
echo -e "║     Backend: OpenClaw Agent Runtime      ║"
echo -e "╚══════════════════════════════════════════╝${NC}"
echo ""
echo -e "  🌐 App:      http://localhost:3000"
echo -e "  🦞 OpenClaw: http://localhost:18789 (internal)"
echo -e "  🌐 Public:   https://jarvis.md (after DNS + SSL)"
echo ""
echo -e "${YELLOW}Architecture:${NC}"
echo -e "  Browser → Jarvis.md (Next.js) → OpenClaw Gateway (ws://)"
echo -e "         → Auth, Billing, UI       → Agent, Tools, Memory"
echo ""
echo -e "${YELLOW}Next steps:${NC}"
echo -e "  1. Edit .env — add LLM API keys (ANTHROPIC_API_KEY, OPENAI_API_KEY)"
echo -e "  2. Edit .env — add OAuth credentials (Google/GitHub)"
echo -e "  3. Point jarvis.md DNS A record → this server IP"
echo -e "  4. Setup SSL: certbot (instructions in nginx config)"
echo -e "  5. docker compose restart"
echo ""
echo -e "${CYAN}Quick test:${NC}"
echo -e "  curl -sf http://localhost:3000 | head -1"
echo -e "  docker compose logs openclaw --tail 20"
echo ""
