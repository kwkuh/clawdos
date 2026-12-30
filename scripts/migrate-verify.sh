#!/bin/bash
# ============================================================
# ClawdOS — Post-Migration Health Check
# ============================================================
# Run anytime to verify system integrity
# ============================================================

set -e
RED='\033[0;31m'; GREEN='\033[0;32m'; YELLOW='\033[1;33m'; CYAN='\033[0;36m'; NC='\033[0m'
PASS=0; FAIL=0; WARN=0

check() {
  if eval "$2" &>/dev/null; then
    echo -e "  ✅ $1"
    ((PASS++))
  else
    echo -e "  ❌ $1"
    ((FAIL++))
  fi
}

warn_check() {
  if eval "$2" &>/dev/null; then
    echo -e "  ✅ $1"
    ((PASS++))
  else
    echo -e "  ⚠️  $1"
    ((WARN++))
  fi
}

echo ""
echo -e "${CYAN}ClawdOS Health Check${NC}"
echo -e "${CYAN}$(date)${NC}"
echo ""

echo -e "${CYAN}[Containers]${NC}"
for c in clawdos-app clawdos-db clawdos-redis clawdos-nginx clawdos-openclaw; do
  check "$c running" "[ \$(docker inspect -f '{{.State.Status}}' $c 2>/dev/null) = 'running' ]"
done

echo -e "\n${CYAN}[Ports]${NC}"
check "Port 80 (HTTP)" "ss -tlnp | grep -q ':80 '"
check "Port 443 (HTTPS)" "ss -tlnp | grep -q ':443 '"
check "Port 3000 (App)" "ss -tlnp | grep -q ':3000 '"
warn_check "Port 18790 (OpenClaw bridge)" "ss -tlnp | grep -q ':18790 '"

echo -e "\n${CYAN}[HTTP]${NC}"
HTTP=$(curl -sk -o /dev/null -w '%{http_code}' http://localhost:3000 2>/dev/null)
check "App responds 200 (got: $HTTP)" "[ '$HTTP' = '200' ]"

HTTPS=$(curl -sk -o /dev/null -w '%{http_code}' https://localhost 2>/dev/null)
check "HTTPS responds (got: $HTTPS)" "[ '$HTTPS' = '200' ] || [ '$HTTPS' = '301' ] || [ '$HTTPS' = '302' ]"

echo -e "\n${CYAN}[Database]${NC}"
check "PostgreSQL healthy" "docker exec clawdos-db pg_isready -U clawdos -d clawdosmd"

UC=$(docker exec clawdos-db psql -U clawdos -d clawdosmd -t -c "SELECT count(*) FROM \"User\"" 2>/dev/null | tr -d ' ')
CC=$(docker exec clawdos-db psql -U clawdos -d clawdosmd -t -c "SELECT count(*) FROM \"Conversation\"" 2>/dev/null | tr -d ' ')
MC=$(docker exec clawdos-db psql -U clawdos -d clawdosmd -t -c "SELECT count(*) FROM \"Message\"" 2>/dev/null | tr -d ' ')
echo -e "  📊 Users: $UC | Conversations: $CC | Messages: $MC"

check "Users exist (count: $UC)" "[ '$UC' -gt 0 ] 2>/dev/null"

echo -e "\n${CYAN}[Redis]${NC}"
check "Redis healthy" "docker exec clawdos-redis redis-cli ping | grep -q PONG"

echo -e "\n${CYAN}[OpenClaw]${NC}"
check "Config exists" "[ -f /root/.openclaw/openclaw.json ]"
check "Settings exists" "[ -f /root/.openclaw/clawdos-settings.json ]"
check "Agents dir exists" "[ -d /root/.openclaw/agents ]"
warn_check "Bridge service active" "systemctl is-active openclaw-bridge"

echo -e "\n${CYAN}[Backups]${NC}"
warn_check "Backup script exists" "[ -f /root/scripts/daily-backup.sh ]"
warn_check "Cron configured" "crontab -l 2>/dev/null | grep -q daily-backup"
LATEST=$(ls -1d /root/backups/2* 2>/dev/null | tail -1)
if [ -n "$LATEST" ]; then
  echo -e "  📁 Latest backup: $LATEST"
else
  echo -e "  ⚠️  No backups found"
  ((WARN++))
fi

echo -e "\n${CYAN}[Disk]${NC}"
DISK_USE=$(df -h / | awk 'NR==2{print $5}' | tr -d '%')
if [ "$DISK_USE" -lt 75 ]; then
  echo -e "  ✅ Disk usage: ${DISK_USE}% (healthy)"
  ((PASS++))
elif [ "$DISK_USE" -lt 90 ]; then
  echo -e "  ⚠️  Disk usage: ${DISK_USE}% (getting full)"
  ((WARN++))
else
  echo -e "  ❌ Disk usage: ${DISK_USE}% (critical!)"
  ((FAIL++))
fi

echo -e "\n${CYAN}[Git]${NC}"
if [ -d /root/clawdos/.git ]; then
  BRANCH=$(cd /root/clawdos && git branch --show-current 2>/dev/null)
  REMOTE=$(cd /root/clawdos && git remote get-url origin 2>/dev/null)
  echo -e "  ✅ Git repo: branch=$BRANCH remote=$REMOTE"
  ((PASS++))
else
  echo -e "  ⚠️  No git repo (push via GitHub Actions won't work)"
  ((WARN++))
fi

# Summary
echo ""
echo -e "${CYAN}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
TOTAL=$((PASS + FAIL + WARN))
echo -e "  Results: ${GREEN}$PASS passed${NC}, ${RED}$FAIL failed${NC}, ${YELLOW}$WARN warnings${NC} / $TOTAL checks"

if [ "$FAIL" -eq 0 ]; then
  echo -e "  ${GREEN}System is healthy ✅${NC}"
else
  echo -e "  ${RED}System has issues — fix failed checks above${NC}"
fi
echo ""
