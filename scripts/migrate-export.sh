#!/bin/bash
# ============================================================
# Jarvis.md Migration — EXPORT (run on OLD server)
# ============================================================
# Usage: ./scripts/migrate-export.sh [/path/to/export]
# Creates a complete portable migration bundle
# ============================================================

set -e
RED='\033[0;31m'; GREEN='\033[0;32m'; YELLOW='\033[1;33m'; NC='\033[0m'
log() { echo -e "${GREEN}[EXPORT]${NC} $1"; }
warn() { echo -e "${YELLOW}[WARN]${NC} $1"; }
err() { echo -e "${RED}[ERROR]${NC} $1"; exit 1; }

EXPORT_DIR="${1:-/root/jarvis-migration-$(date +%Y%m%d-%H%M%S)}"
mkdir -p "$EXPORT_DIR"

log "Starting Jarvis.md migration export..."
log "Export directory: $EXPORT_DIR"

# --- 1. PostgreSQL Full Dump ---
log "1/7 Dumping PostgreSQL database..."
docker exec jarvis-db pg_dumpall -U jarvis > "$EXPORT_DIR/db-full.sql" 2>/dev/null \
  || docker exec jarvis-db pg_dump -U jarvis -d jarvismd --clean --if-exists > "$EXPORT_DIR/db-full.sql"
gzip -f "$EXPORT_DIR/db-full.sql"
log "  → DB dump: $(du -sh "$EXPORT_DIR/db-full.sql.gz" | cut -f1)"

# --- 2. Project Source Code ---
log "2/7 Copying project source..."
tar czf "$EXPORT_DIR/jarvis-md-src.tar.gz" \
  -C /root jarvis-md/ \
  --exclude='jarvis-md/node_modules' \
  --exclude='jarvis-md/.next' \
  --exclude='jarvis-md/.git' 2>/dev/null
log "  → Source: $(du -sh "$EXPORT_DIR/jarvis-md-src.tar.gz" | cut -f1)"

# --- 3. Environment & Secrets ---
log "3/7 Exporting environment config..."
cp /root/jarvis-md/.env "$EXPORT_DIR/env-production"
# Mask nothing — this is a secure migration bundle
log "  → .env copied (contains secrets — keep secure!)"

# --- 4. OpenClaw Full State ---
log "4/7 Backing up OpenClaw state..."
tar czf "$EXPORT_DIR/openclaw-full.tar.gz" -C /root .openclaw/ 2>/dev/null
log "  → OpenClaw: $(du -sh "$EXPORT_DIR/openclaw-full.tar.gz" | cut -f1)"

# --- 5. Nginx + SSL ---
log "5/7 Backing up Nginx & SSL certs..."
tar czf "$EXPORT_DIR/nginx-ssl.tar.gz" \
  -C /root/jarvis-md nginx/ 2>/dev/null
log "  → Nginx + SSL: $(du -sh "$EXPORT_DIR/nginx-ssl.tar.gz" | cut -f1)"

# --- 6. Systemd Services ---
log "6/7 Backing up custom services..."
mkdir -p "$EXPORT_DIR/systemd"
cp /etc/systemd/system/openclaw-bridge.service "$EXPORT_DIR/systemd/" 2>/dev/null || true
log "  → Systemd services copied"

# --- 7. Crontab ---
log "7/7 Backing up crontab..."
crontab -l > "$EXPORT_DIR/crontab.txt" 2>/dev/null || echo "# no crontab" > "$EXPORT_DIR/crontab.txt"
cp /root/scripts/daily-backup.sh "$EXPORT_DIR/" 2>/dev/null || true
log "  → Crontab exported"

# --- Summary ---
echo ""
log "============================================"
log " EXPORT COMPLETE"
log "============================================"
echo ""
ls -lh "$EXPORT_DIR/"
echo ""
TOTAL=$(du -sh "$EXPORT_DIR" | cut -f1)
log "Total bundle size: $TOTAL"
log "Location: $EXPORT_DIR"
echo ""
log "Next step: Transfer to new server:"
echo "  scp -r $EXPORT_DIR root@NEW_SERVER_IP:/root/"
echo ""
log "Then on the new server, run:"
echo "  ./scripts/migrate-import.sh /root/$(basename $EXPORT_DIR)"
