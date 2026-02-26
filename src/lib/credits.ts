import { db } from "@/lib/db";

type ModelPricing = { costIn: number; costOut: number; priceIn: number; priceOut: number };

// In-memory cache (refreshes every 5 min)
let pricingCache: Record<string, ModelPricing> = {};
let cacheUpdatedAt = 0;
const CACHE_TTL = 5 * 60 * 1000; // 5 minutes

// Default pricing for unknown models (safe high markup  -  guarantees profit)
const DEFAULT_PRICING: ModelPricing = { costIn: 5.00, costOut: 25.00, priceIn: 15.00, priceOut: 75.00 };

// Plan-based discount multipliers
const PLAN_DISCOUNTS: Record<string, number> = {
  trial: 1.0,
  starter: 1.0,
  pro: 0.85,
  team: 0.75,
};

/**
 * Load model pricing from DB into memory cache
 */
async function refreshPricingCache(): Promise<void> {
  try {
    const models = await db.$queryRaw`
      SELECT m."modelId", p."name" as "providerName",
        m."costInput", m."costOutput", m."priceInput", m."priceOutput"
      FROM "Model" m
      JOIN "Provider" p ON p.id = m."providerId"
      WHERE m."isActive" = true
    ` as any[];

    const cache: Record<string, ModelPricing> = {};
    for (const m of models) {
      const pricing: ModelPricing = {
        costIn: Number(m.costInput),
        costOut: Number(m.costOutput),
        priceIn: Number(m.priceInput),
        priceOut: Number(m.priceOutput),
      };
      // Map multiple key formats for lookup flexibility
      cache[m.modelId] = pricing;
      cache[`${m.providerName}/${m.modelId}`] = pricing;
    }

    pricingCache = cache;
    cacheUpdatedAt = Date.now();
    console.log(`[credits] Pricing cache refreshed: ${models.length} models`);
  } catch (e) {
    console.error("[credits] Failed to refresh pricing cache:", e);
    // Keep stale cache if refresh fails
  }
}

/**
 * Get pricing for a model (from cache, auto-refreshes)
 */
export async function getModelPricing(modelId: string): Promise<ModelPricing> {
  if (Date.now() - cacheUpdatedAt > CACHE_TTL || Object.keys(pricingCache).length === 0) {
    await refreshPricingCache();
  }

  // Try exact match, then strip provider prefix
  if (pricingCache[modelId]) return pricingCache[modelId];

  // Try without provider prefix (e.g., "haimaker/gpt-5.2" -> "gpt-5.2")
  const parts = modelId.split("/");
  if (parts.length > 1) {
    const shortId = parts.slice(1).join("/");
    if (pricingCache[shortId]) return pricingCache[shortId];
  }

  // Try with common provider prefixes
  for (const prefix of ["haimaker", "openai", "anthropic", "google"]) {
    const withPrefix = `${prefix}/${modelId}`;
    if (pricingCache[withPrefix]) return pricingCache[withPrefix];
  }

  console.warn(`[credits] No pricing found for model: ${modelId}, using default (high markup)`);
  return DEFAULT_PRICING;
}

/**
 * Synchronous pricing lookup (uses cached data, falls back to default)
 */
export function getModelPricingSync(modelId: string): ModelPricing {
  if (Object.keys(pricingCache).length === 0) return DEFAULT_PRICING;

  if (pricingCache[modelId]) return pricingCache[modelId];
  const parts = modelId.split("/");
  if (parts.length > 1) {
    const shortId = parts.slice(1).join("/");
    if (pricingCache[shortId]) return pricingCache[shortId];
  }
  return DEFAULT_PRICING;
}

/**
 * Calculate the credit cost for a message
 */
export async function calculateMessageCost(
  modelId: string,
  inputTokens: number,
  outputTokens: number,
  plan: string = "trial",
  isByok: boolean = false
): Promise<{ totalCost: number; tokenCost: number; platformFee: number; ourCost: number; margin: number }> {
  const pricing = await getModelPricing(modelId);
  const discount = PLAN_DISCOUNTS[plan] || 1.0;

  if (isByok) {
    const platformFee = 0.003 * discount;
    return { totalCost: platformFee, tokenCost: 0, platformFee, ourCost: 0, margin: 1.0 };
  }

  const inputCost = (inputTokens / 1_000_000) * pricing.priceIn;
  const outputCost = (outputTokens / 1_000_000) * pricing.priceOut;
  const tokenCost = (inputCost + outputCost) * discount;
  const platformFee = 0.001;
  const totalCost = tokenCost + platformFee;

  const ourInputCost = (inputTokens / 1_000_000) * pricing.costIn;
  const ourOutputCost = (outputTokens / 1_000_000) * pricing.costOut;
  const ourCost = ourInputCost + ourOutputCost;

  const marginPct = totalCost > 0 ? (totalCost - ourCost) / totalCost : 0;

  return { totalCost, tokenCost, platformFee, ourCost, margin: marginPct };
}

/**
 * Deduct credits from user balance and log transaction
 */
export async function deductCredits(
  userId: string,
  amount: number,
  description: string,
  metadata: Record<string, any> = {}
): Promise<{ success: boolean; newBalance: number }> {
  const user = await db.user.findUnique({
    where: { id: userId },
    select: { creditBalance: true },
  });
  if (!user) return { success: false, newBalance: 0 };

  const currentBalance = Number(user.creditBalance) || 0;
  if (currentBalance < amount && amount > 0) {
    return { success: false, newBalance: currentBalance };
  }

  const newBalance = currentBalance - amount;
  await db.$transaction([
    db.user.update({ where: { id: userId }, data: { creditBalance: newBalance } }),
    db.$executeRaw`INSERT INTO "CreditTransaction" ("id", "userId", "type", "amount", "balance", "description", "metadata", "createdAt")
      VALUES (gen_random_uuid()::text, ${userId}, 'usage', ${-amount}, ${newBalance}, ${description}, ${JSON.stringify(metadata)}::jsonb, NOW())`,
  ]);
  return { success: true, newBalance };
}

/**
 * Add credits to user balance
 */
export async function addCredits(
  userId: string,
  amount: number,
  type: string,
  description: string,
  metadata: Record<string, any> = {}
): Promise<{ success: boolean; newBalance: number }> {
  const user = await db.user.findUnique({
    where: { id: userId },
    select: { creditBalance: true, totalCreditsAdded: true },
  });
  if (!user) return { success: false, newBalance: 0 };

  const currentBalance = Number(user.creditBalance) || 0;
  const totalAdded = Number(user.totalCreditsAdded) || 0;
  const newBalance = currentBalance + amount;

  await db.$transaction([
    db.user.update({ where: { id: userId }, data: { creditBalance: newBalance, totalCreditsAdded: totalAdded + amount } }),
    db.$executeRaw`INSERT INTO "CreditTransaction" ("id", "userId", "type", "amount", "balance", "description", "metadata", "createdAt")
      VALUES (gen_random_uuid()::text, ${userId}, ${type}, ${amount}, ${newBalance}, ${description}, ${JSON.stringify(metadata)}::jsonb, NOW())`,
  ]);
  return { success: true, newBalance };
}

export function getMinimumMessageCost(): number { return 0.001; }

export async function getUserCredits(userId: string) {
  const user = await db.user.findUnique({
    where: { id: userId },
    select: { creditBalance: true, totalCreditsAdded: true, plan: true, trialMessagesUsed: true, trialMessagesLimit: true },
  });
  if (!user) return null;
  return {
    balance: Number(user.creditBalance) || 0,
    totalAdded: Number(user.totalCreditsAdded) || 0,
    plan: user.plan || "trial",
    trialUsed: user.trialMessagesUsed || 0,
    trialLimit: user.trialMessagesLimit || 50,
    isTrial: user.plan === "trial",
    isTrialExpired: user.plan === "trial" && (user.trialMessagesUsed || 0) >= (user.trialMessagesLimit || 50),
  };
}

/**
 * Force refresh pricing cache (call after admin updates models)
 */
export async function invalidatePricingCache(): Promise<void> {
  cacheUpdatedAt = 0;
  await refreshPricingCache();
}

