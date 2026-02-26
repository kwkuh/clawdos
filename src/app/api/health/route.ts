// src/app/api/health/route.ts
// Comprehensive health check for all Jarvis.md services.
// Returns 200 if all healthy, 503 if any critical service is down.
// Safe to call from UptimeRobot / any external monitor.
// No auth required (intentionally public).

import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { redis } from "@/lib/redis";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const OPENCLAW_WS_URL = process.env.OPENCLAW_GATEWAY_URL || "ws://host.docker.internal:18790";
const OPENCLAW_HTTP_URL = OPENCLAW_WS_URL.replace(/^ws(s)?:\/\//, (_, s) => `http${s ?? ""}://`).replace(/\/[^/]*$/, "/health");

async function checkDb(): Promise<{ ok: boolean; latencyMs: number; error?: string }> {
  const start = Date.now();
  try {
    await db.$queryRaw`SELECT 1`;
    return { ok: true, latencyMs: Date.now() - start };
  } catch (e: any) {
    return { ok: false, latencyMs: Date.now() - start, error: e.message };
  }
}

async function checkRedis(): Promise<{ ok: boolean; latencyMs: number; error?: string }> {
  const start = Date.now();
  try {
    await redis.ping();
    return { ok: true, latencyMs: Date.now() - start };
  } catch (e: any) {
    return { ok: false, latencyMs: Date.now() - start, error: e.message };
  }
}

async function checkWorkerHeartbeat(): Promise<{ ok: boolean; lastBeat?: string; error?: string }> {
  try {
    const lastBeat = await redis.get("worker:heartbeat");
    if (!lastBeat) return { ok: false, error: "No heartbeat  -  worker may be down" };
    const age = Date.now() - Number(lastBeat);
    if (age > 5 * 60 * 1000) {
      return { ok: false, lastBeat: new Date(Number(lastBeat)).toISOString(), error: `Heartbeat stale (${Math.round(age / 1000)}s ago)` };
    }
    return { ok: true, lastBeat: new Date(Number(lastBeat)).toISOString() };
  } catch (e: any) {
    return { ok: false, error: e.message };
  }
}

async function checkOpenClaw(): Promise<{ ok: boolean; latencyMs: number; error?: string }> {
  const start = Date.now();
  try {
    // OpenClaw doesn't expose HTTP health, so we check if the WS port is reachable via TCP.
    // We use a quick HTTP HEAD to the gateway  -  it will fail with ECONNREFUSED if down.
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 3000);
    try {
      await fetch(OPENCLAW_HTTP_URL, { method: "HEAD", signal: controller.signal });
    } catch (e: any) {
      // ECONNREFUSED or network error = down; "only absolute URLs" = URL issue
      if (e.message?.includes("ECONNREFUSED") || e.name === "AbortError") {
        return { ok: false, latencyMs: Date.now() - start, error: "OpenClaw gateway unreachable" };
      }
      // Non-connection errors (404, ENOTFOUND on docker internal)  -  treat as up
    } finally {
      clearTimeout(timeout);
    }
    return { ok: true, latencyMs: Date.now() - start };
  } catch (e: any) {
    return { ok: false, latencyMs: Date.now() - start, error: e.message };
  }
}

export async function GET() {
  const start = Date.now();

  const [dbStatus, redisStatus, workerStatus, openclawStatus] = await Promise.all([
    checkDb(),
    checkRedis(),
    checkWorkerHeartbeat(),
    checkOpenClaw(),
  ]);

  const allCriticalOk = dbStatus.ok && redisStatus.ok;
  const status = allCriticalOk ? "ok" : "degraded";
  const httpStatus = allCriticalOk ? 200 : 503;

  return NextResponse.json(
    {
      status,
      uptime: process.uptime(),
      timestamp: new Date().toISOString(),
      latencyMs: Date.now() - start,
      services: {
        database: dbStatus,
        redis: redisStatus,
        worker: workerStatus,
        openclaw: openclawStatus,
      },
    },
    { status: httpStatus }
  );
}
