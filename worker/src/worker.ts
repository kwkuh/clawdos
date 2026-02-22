import { Worker, Job } from "bullmq";
import { PrismaClient } from "@prisma/client";
import { createRedisConnection, QUEUE_NAME, ScheduledTaskJob } from "./queue";
import { executePrompt, fetchMemories, chargeForRun } from "./executor";

const prisma = new PrismaClient();

export function startWorker() {
  const worker = new Worker<ScheduledTaskJob>(
    QUEUE_NAME,
    async (job: Job<ScheduledTaskJob>) => {
      const { taskId, userId, title, prompt } = job.data;
      console.log(`[worker] Processing: "${title}" (task: ${taskId}, user: ${userId})`);

      const startTime = Date.now();

      try {
        const user = await prisma.user.findUnique({
          where: { id: userId },
          select: { creditBalance: true, plan: true },
        });
        if (!user) {
          console.warn(`[worker] User ${userId} not found, skipping task ${taskId}`);
          return;
        }

        const balance = Number(user.creditBalance) || 0;
        const isPaid = (user as any).plan !== "trial";
        if (isPaid && balance < 0.002) {
          const msg = "Insufficient credits to run scheduled task.";
          await updateTaskResult(taskId, msg, false);
          console.warn(`[worker] ${msg} User: ${userId}`);
          return;
        }

        const memories = await fetchMemories(userId);
        const result = await executePrompt(userId, prompt, memories);

        if (!result.success && !result.output) {
          const errMsg = `Execution failed: ${result.error || "Unknown error"}`;
          await updateTaskResult(taskId, errMsg, false);
          console.error(`[worker] Task ${taskId} failed:`, result.error);
          throw new Error(errMsg);
        }

        if (isPaid) {
          const charge = await chargeForRun(userId, title, result.tokensIn || 0, result.tokensOut || 0);
          console.log(`[worker] Charged $${charge.cost.toFixed(4)} for task "${title}"`);
        }

        const output = result.output || "(no output)";
        const duration = ((Date.now() - startTime) / 1000).toFixed(1);
        await updateTaskResult(taskId, output, true);
        console.log(`[worker] ✅ Task "${title}" completed in ${duration}s ‑ ${output.length} chars`);

      } catch (err: any) {
        console.error(`[worker] Task ${taskId} error:`, err.message);
        await updateTaskResult(taskId, `Error: ${err.message}`, false);
        throw err;
      }
    },
    {
      connection: createRedisConnection() as any,
      concurrency: 3,
      limiter: {
        max: 10,
        duration: 60_000,
      },
    }
  );

  worker.on("completed", (job) => {
    console.log(`[worker] Job ${job.id} completed`);
  });

  worker.on("failed", (job, err) => {
    console.error(`[worker] Job ${job?.id} failed (attempt ${job?.attemptsMade}):`, err.message);
  });

  worker.on("error", (err) => {
    console.error("[worker] Worker error:", err);
  });

  console.log(`[worker] BullMQ worker started, queue: ${QUEUE_NAME}, concurrency: 3`);
  return worker;
}

// ── Graceful shutdown: drain active jobs before exit ──────────────────────
// Called from worker/src/index.ts SIGTERM/SIGINT handlers.
// BullMQ Worker.close() waits for in-flight jobs to finish (up to timeout).
let _worker: Worker | null = null;

export function startWorkerWithRef(): Worker {
  const w = startWorker() as unknown as Worker;
  _worker = w;
  return w;
}

export async function drainAndClose(timeoutMs = 30_000): Promise<void> {
  if (!_worker) return;
  console.log("[worker] Draining active jobs before shutdown...");
  try {
    await Promise.race([
      _worker.close(),
      new Promise((_, reject) =>
        setTimeout(() => reject(new Error("Drain timeout")), timeoutMs)
      ),
    ]);
    console.log("[worker] All jobs finished, worker closed.");
  } catch (e: any) {
    console.warn(`[worker] Drain ended: ${e.message}`);
  }
}

async function updateTaskResult(taskId: string, result: string, success: boolean) {
  try {
    await prisma.$executeRaw`
      UPDATE "ScheduledTask"
      SET
        "lastRunAt" = NOW(),
        "lastResult" = ${result.slice(0, 5000)},
        "runCount"  = "runCount" + 1,
        "updatedAt" = NOW()
      WHERE "id" = ${taskId}
    `;
  } catch (e) {
    console.error("[worker] updateTaskResult error:", e);
  }
}
