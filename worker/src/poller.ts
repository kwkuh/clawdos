import cron from "node-cron";
import { PrismaClient } from "@prisma/client";
import { getQueue, ScheduledTaskJob } from "./queue";
import cronParser from "./cron-parser";

const prisma = new PrismaClient();

// Check every minute: which tasks are due?
export function startPoller() {
  console.log("[poller] Starting — checking every minute");

  cron.schedule("* * * * *", async () => {
    try {
      const now = new Date();
      const tasks = await prisma.scheduledTask.findMany({
        where: { enabled: true },
        select: {
          id: true, userId: true, title: true, prompt: true,
          schedule: true, runAt: true, lastRunAt: true, runCount: true,
        },
      });

      let enqueued = 0;
      for (const task of tasks) {
        if (shouldRunNow(task, now)) {
          const job: ScheduledTaskJob = {
            taskId: task.id,
            userId: task.userId,
            title: task.title,
            prompt: task.prompt,
          };
          await getQueue().add(`task:${task.id}`, job, {
            // Deduplicate: one job per task per minute
            jobId: `task:${task.id}:${Math.floor(now.getTime() / 60000)}`,
          });
          enqueued++;
          console.log(`[poller] Enqueued: "${task.title}" (${task.id})`);
        }
      }
      if (enqueued > 0) console.log(`[poller] Enqueued ${enqueued} task(s)`);
    } catch (err) {
      console.error("[poller] Error:", err);
    }
  });
}

function shouldRunNow(task: any, now: Date): boolean {
  const schedule: string = task.schedule;
  const lastRun: Date | null = task.lastRunAt;
  const minuteStart = new Date(now);
  minuteStart.setSeconds(0, 0);

  // One-time task
  if (schedule === "once") {
    if (!task.runAt) return false;
    if (task.runCount > 0) return false; // already ran
    const runAt = new Date(task.runAt);
    return runAt <= now;
  }

  // Recurring cron task
  // If task ran already this minute, skip
  if (lastRun && lastRun >= minuteStart) return false;

  return cronParser.matchesNow(schedule, now);
}
