import { Queue, QueueOptions } from "bullmq";
import IORedis from "ioredis";

export const QUEUE_NAME = "scheduled-tasks";

const redisUrl = process.env.REDIS_URL || "redis://localhost:6379";

export function createRedisConnection(): IORedis {
  return new IORedis(redisUrl, {
    maxRetriesPerRequest: null,
    lazyConnect: true,
  });
}

let _queue: Queue | null = null;

export function getQueue(): Queue {
  if (!_queue) {
    _queue = new Queue(QUEUE_NAME, {
      connection: createRedisConnection(),
      defaultJobOptions: {
        attempts: 3,
        backoff: { type: "exponential", delay: 5000 },
        removeOnComplete: { count: 100 },
        removeOnFail: { count: 50 },
      },
    });
  }
  return _queue;
}

export interface ScheduledTaskJob {
  taskId: string;
  userId: string;
  title: string;
  prompt: string;
}
