#!/bin/bash
# ============================================================
# Jarvis.md Migration — IMPORT (run on NEW server)
# ============================================================
# Usage: ./migrate-import.sh /path/to/migration-bundle
# Sets up entire stack from migration export
# ============================================================

set -e
RED='\033[0;31m'; GREEN='\033[0;32m'; YELLOW='\033[1;33m'; CYAN='\033[0;36m'; NC='\033[0m'
log() { echo -e "${GREEN}[IMPORT]${NC} $1"; }
warn() { echo -e "${YELLOW}[WARN]${NC} $1"; }
err() { echo -e "${RED}[ERROR]${NC} $1"; exit 1; }
step() { echo -e "\n${CYAN}━━━ Step $1 ━━━${NC}"; }

BUNDLE_DIR="${1:-}"
if [ -z "$BUNDLE_DIR" ] || [ ! -d "$BUNDLE_DIR" ]; then
  err "Usage: $0 /path/to/migration-bundle"
fi

echo ""
echo -e "${CYAN}╔══════════════════════════════════════════════╗${NC}"
echo -e "${CYAN}║    Jarvis.md — Server Migration Import       ║${NC}"
echo -e "${CYAN}╚══════════════════════════════════════════════╝${NC}"
echo ""
log "Bundle: $BUNDLE_DIR"

# Pre-flight check
step "0/10 — Pre-flight Checks"
log "Checking bundle contents..."
REQUIRED_FILES=("db-full.sql.gz" "jarvis-md-src.tar.gz" "env-production" "openclaw-full.tar.gz")
for f in "${REQUIRED_FILES[@]}"; do
  if [ ! -f "$BUNDLE_DIR/$f" ]; then
    err "Missing required file: $f"
  fi
  log "  ✓ $f ($(du -sh "$BUNDLE_DIR/$f" | cut -f1))"
done

# --- 1. Install Docker ---
step "1/10 — Installing Docker"
if command -v docker &>/dev/null; then
  log "Docker already installed: $(docker --version)"
else
  log "Installing Docker..."
  curl -fsSL https://get.docker.com | sh
  systemctl enable docker
  systemctl start docker
  log "Docker installed: $(docker --version)"
fi

if command -v docker compose &>/dev/null; then
  log "Docker Compose: $(docker compose version)"
else
  err "Docker Compose not found. Install it first."
fi

# --- 2. Install socat ---
step "2/10 — Installing dependencies"
apt-get update -qq && apt-get install -y -qq socat git > /dev/null 2>&1
log "socat + git installed"

# --- 3. Restore Source Code ---
step "3/10 — Restoring source code"
if [ -d /root/jarvis-md ]; then
  warn "Existing /root/jarvis-md found — backing up to /root/jarvis-md.old"
  mv /root/jarvis-md /root/jarvis-md.old
fi
tar xzf "$BUNDLE_DIR/jarvis-md-src.tar.gz" -C /root/
log "Source code restored to /root/jarvis-md"

# --- 4. Restore Environment ---
step "4/10 — Restoring environment config"
cp "$BUNDLE_DIR/env-production" /root/jarvis-md/.env
log ".env restored"

# Check if NEW_SERVER_IP needs to be updated
CURRENT_URL=$(grep NEXT_PUBLIC_APP_URL /root/jarvis-md/.env | cut -d= -f2)
log "Current APP_URL: $CURRENT_URL"
echo ""
read -p "Update APP_URL? (Enter new URL or press Enter to keep): " NEW_URL
if [ -n "$NEW_URL" ]; then
  sed -i "s|NEXT_PUBLIC_APP_URL=.*|NEXT_PUBLIC_APP_URL=$NEW_URL|" /root/jarvis-md/.env
  sed -i "s|NEXTAUTH_URL=.*|NEXTAUTH_URL=$NEW_URL|" /root/jarvis-md/.env
  log "APP_URL updated to $NEW_URL"
fi

# --- 5. Restore OpenClaw ---
step "5/10 — Restoring OpenClaw state"
tar xzf "$BUNDLE_DIR/openclaw-full.tar.gz" -C /root/
log "OpenClaw config + agents + workspace restored to /root/.openclaw/"

# --- 6. Restore Nginx + SSL ---
step "6/10 — Restoring Nginx & SSL"
if [ -f "$BUNDLE_DIR/nginx-ssl.tar.gz" ]; then
  tar xzf "$BUNDLE_DIR/nginx-ssl.tar.gz" -C /root/jarvis-md/
  log "Nginx config + SSL certs restored"
else
  warn "No nginx-ssl.tar.gz found — you'll need to set up SSL manually"
fi

# --- 7. Start Docker Stack ---
step "7/10 — Building & starting Docker stack"
cd /root/jarvis-md

log "Building containers (this takes 1-3 minutes)..."
docker compose build 2>&1 | tail -5

log "Starting services..."
docker compose up -d 2>&1

# Wait for DB to be healthy
log "Waiting for PostgreSQL to be healthy..."
for i in $(seq 1 30); do
  if docker exec jarvis-db pg_isready -U jarvis -d jarvismd &>/dev/null; then
    log "PostgreSQL is ready!"
    break
  fi
  sleep 2
done

# --- 8. Restore Database ---
step "8/10 — Restoring database"
log "Importing PostgreSQL dump..."
gunzip -k "$BUNDLE_DIR/db-full.sql.gz" 2>/dev/null || true
SQL_FILE="$BUNDLE_DIR/db-full.sql"
if [ ! -f "$SQL_FILE" ]; then
  gunzip -c "$BUNDLE_DIR/db-full.sql.gz" > "$SQL_FILE"
fi

# Run Prisma push first to ensure schema exists
docker exec jarvis-app sh -c "npx prisma db push --skip-generate" 2>/dev/null || true

# Restore data
docker exec -i jarvis-db psql -U jarvis -d jarvismd < "$SQL_FILE" 2>/dev/null
log "Database restored successfully"

# Cleanup temp SQL
rm -f "$SQL_FILE"

# --- 9. Setup socat bridge + systemd ---
step "9/10 — Setting up OpenClaw bridge"
if [ -f "$BUNDLE_DIR/systemd/openclaw-bridge.service" ]; then
  cp "$BUNDLE_DIR/systemd/openclaw-bridge.service" /etc/systemd/system/
  systemctl daemon-reload
  systemctl enable openclaw-bridge
  systemctl start openclaw-bridge
  log "OpenClaw socat bridge started"
else
  # Create bridge service manually
  cat > /etc/systemd/system/openclaw-bridge.service << 'SVCEOF'
[Unit]
Description=OpenClaw Gateway Bridge (socat)
After=network.target docker.service
Wants=docker.service

[Service]
Type=simple
ExecStart=/usr/bin/socat TCP-LISTEN:18790,fork,reuseaddr TCP:127.0.0.1:18789
Restart=always
RestartSec=3

[Install]
WantedBy=multi-user.target
SVCEOF
  systemctl daemon-reload
  systemctl enable openclaw-bridge
  systemctl start openclaw-bridge
  log "OpenClaw socat bridge created and started"
fi

# --- 10. Setup Crontab + Backup Script ---
step "10/10 — Restoring cron & backup"
mkdir -p /root/scripts /root/backups
if [ -f "$BUNDLE_DIR/daily-backup.sh" ]; then
  cp "$BUNDLE_DIR/daily-backup.sh" /root/scripts/
  chmod +x /root/scripts/daily-backup.sh
fi
if [ -f "$BUNDLE_DIR/crontab.txt" ]; then
  crontab "$BUNDLE_DIR/crontab.txt"
  log "Crontab restored"
fi

# ============================================
# VERIFICATION
# ============================================
echo ""
echo -e "${CYAN}━━━ Verification ━━━${NC}"
echo ""

# Check all containers
PASS=true
for c in jarvis-app jarvis-db jarvis-redis jarvis-nginx jarvis-openclaw; do
  STATUS=$(docker inspect -f '{{.State.Status}}' $c 2>/dev/null || echo "missing")
  if [ "$STATUS" = "running" ]; then
    echo -e "  ✅ $c — ${GREEN}running${NC}"
  else
    echo -e "  ❌ $c — ${RED}$STATUS${NC}"
    PASS=false
  fi
done

# Check ports
echo ""
for port in 80 443 3000; do
  if ss -tlnp | grep -q ":$port "; then
    echo -e "  ✅ Port $port — ${GREEN}listening${NC}"
  else
    echo -e "  ❌ Port $port — ${RED}not listening${NC}"
    PASS=false
  fi
done

# Check socat bridge
echo ""
if ss -tlnp | grep -q ":18790 "; then
  echo -e "  ✅ OpenClaw bridge (18790) — ${GREEN}active${NC}"
else
  echo -e "  ⚠️  OpenClaw bridge (18790) — ${YELLOW}not detected (may need a minute)${NC}"
fi

# HTTP check
echo ""
HTTP_CODE=$(curl -sk -o /dev/null -w '%{http_code}' http://localhost:3000 2>/dev/null || echo "000")
if [ "$HTTP_CODE" = "200" ]; then
  echo -e "  ✅ HTTP localhost:3000 — ${GREEN}200 OK${NC}"
else
  echo -e "  ⚠️  HTTP localhost:3000 — ${YELLOW}$HTTP_CODE${NC} (may need 30s to warm up)"
fi

# DB check
echo ""
USER_COUNT=$(docker exec jarvis-db psql -U jarvis -d jarvismd -t -c "SELECT count(*) FROM \"User\"" 2>/dev/null | tr -d ' ')
MSG_COUNT=$(docker exec jarvis-db psql -U jarvis -d jarvismd -t -c "SELECT count(*) FROM \"Message\"" 2>/dev/null | tr -d ' ')
CONV_COUNT=$(docker exec jarvis-db psql -U jarvis -d jarvismd -t -c "SELECT count(*) FROM \"Conversation\"" 2>/dev/null | tr -d ' ')
echo -e "  📊 DB: ${USER_COUNT:-?} users, ${CONV_COUNT:-?} conversations, ${MSG_COUNT:-?} messages"

echo ""
if [ "$PASS" = true ]; then
  echo -e "${GREEN}╔══════════════════════════════════════════════╗${NC}"
  echo -e "${GREEN}║        ✅ MIGRATION COMPLETE                  ║${NC}"
  echo -e "${GREEN}╚══════════════════════════════════════════════╝${NC}"
else
  echo -e "${YELLOW}╔══════════════════════════════════════════════╗${NC}"
  echo -e "${YELLOW}║  ⚠️  MIGRATION DONE — some checks failed      ║${NC}"
  echo -e "${YELLOW}╚══════════════════════════════════════════════╝${NC}"
fi

echo ""
log "Post-migration checklist:"
echo "  1. Update DNS A record to point to this server's IP"
echo "  2. Run Certbot for valid SSL: certbot certonly --webroot -w /var/www/certbot -d jarvis.md"
echo "  3. Update GitHub Actions secrets (VPS_HOST, VPS_PASSWORD) if changed"
echo "  4. Test: register new user, send a chat message, check admin panel"
echo "  5. Once verified, decommission old server"
echo ""
