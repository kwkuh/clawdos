#!/bin/bash
# If ENABLE_SOCAT=true, start socat bridge (for per-agent containers on Docker network)
if [ "$ENABLE_SOCAT" = "true" ]; then
  echo "[entrypoint] Starting socat bridge 0.0.0.0:18790 -> 127.0.0.1:18789"
  socat TCP-LISTEN:18790,fork,reuseaddr,bind=0.0.0.0 TCP:127.0.0.1:18789 &
fi

# Start OpenClaw gateway
exec openclaw gateway --port 18789
