import { db } from "@/lib/db";

// Model pricing: cost to us (per 1M tokens) and price to user (2.5-3× markup)
// Format: { input_cost_per_1M, output_cost_per_1M, user_input_per_1M, user_output_per_1M }
const MODEL_PRICING: Record<string, { costIn: number; costOut: number; priceIn: number; priceOut: number }> = {
  // Light tier — 3× markup (highest margin)
  "moonshotai/kimi-k2.5":           { costIn: 0.60, costOut: 3.00, priceIn: 2.00, priceOut: 9.00 },
  "haimaker/moonshotai/kimi-k2.5":  { costIn: 0.60, costOut: 3.00, priceIn: 2.00, priceOut: 9.00 },

  // Standard tier — 2.5× markup
  "gpt-5.2-chat-latest":            { costIn: 1.75, costOut: 14.00, priceIn: 5.00, priceOut: 35.00 },
  "haimaker/gpt-5.2-chat-latest":   { costIn: 1.75, costOut: 14.00, priceIn: 5.00, priceOut: 35.00 },

  // Premium tier — 2.5× markup
  "anthropic/claude-opus-4-5-20251101": { costIn: 5.00, costOut: 25.00, priceIn: 12.50, priceOut: 62.50 },
  "us/claude-opus-4-6-20250205":        { costIn: 5.50, costOut: 27.50, priceIn: 14.00, priceOut: 70.00 },
  "us/claude-opus-4-6":                 { costIn: 5.50, costOut: 27.50, priceIn: 14.00, priceOut: 70.00 },
  "claude-opus-4-5":                    { costIn: 5.00, costOut: 25.00, priceIn: 12.50, priceOut: 62.50 },
};

// Default pricing for unknown models (safe high markup)
const DEFAULT_PRICING = { costIn: 5.00, costOut: 25.00, priceIn: 15.00, priceOut: 75.00 };

// Plan-based discount multipliers (lower = cheaper for user)
const PLAN_DISCOUNTS: Record<string, number> = {
  trial: 1.0,    // no discount
  starter: 1.0,  // BYOK users, platform fee only
  pro: 0.85,     // 15% discount
  team: 0.75,    // 25% discount
};

export function getModelPricing(modelId: string) {
  return MODEL_PRICING[modelId] || DEFAULT_PRICING;
}

/**
 * Calculate the credit cost for a message
 * Returns cost in USD (e.g., 0.0234)
 */
export function calculateMessageCost(
  modelId: string,
  inputTokens: number,
  outputTokens: number,
  plan: string = "trial",
  isByok: boolean = false
): { totalCost: number; tokenCost: number; platformFee: number; ourCost: number; margin: number } {
  const pricing = getModelPricing(modelId);
  const discount = PLAN_DISCOUNTS[plan] || 1.0;

  if (isByok) {
    // BYOK: only charge platform fee (no token cost)
    const platformFee = 0.003 * discount; // $0.003 per message base
    return {
      totalCost: platformFee,
      tokenCost: 0,
      platformFee,
      ourCost: 0,
      margin: 1.0,
    };
  }

  // Managed AI: charge for tokens + platform fee
  const inputCost = (inputTokens / 1_000_000) * pricing.priceIn;
  const outputCost = (outputTokens / 1_000_000) * pricing.priceOut;
  const tokenCost = (inputCost + outputCost) * discount;
  const platformFee = 0.001; // minimal platform fee baked in
  const totalCost = tokenCost + platformFee;

  // Our actual cost
  const ourInputCost = (inputTokens / 1_000_000) * pricing.costIn;
  const ourOutputCost = (outputTokens / 1_000_000) * pricing.costOut;
  const ourCost = ourInputCost + ourOutputCost;

  const margin = totalCost > 0 ? (totalCost - ourCost) / totalCost : 0;

  return { totalCost, tokenCost, platformFee, ourCost, margin };
}

/**
 * Deduct credits from user balance and log transaction
 * Returns false if insufficient credits
 */
export async function deductCredits(
  userId: string,
  amount: number,
  description: string,
  metadata: Record<string, any> = {}
): Promise<{ success: boolean; newBalance: number }> {
  // Get current balance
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

  // Update balance and create transaction atomically
  await db.$transaction([
    db.user.update({
      where: { id: userId },
      data: { creditBalance: newBalance },
    }),
    db.$executeRaw`INSERT INTO "CreditTransaction" ("id", "userId", "type", "amount", "balance", "description", "metadata", "createdAt")
      VALUES (gen_random_uuid()::text, ${userId}, 'usage', ${-amount}, ${newBalance}, ${description}, ${JSON.stringify(metadata)}::jsonb, NOW())`,
  ]);

  return { success: true, newBalance };
}

/**
 * Add credits to user balance (top-up, subscription, welcome bonus)
 */
export async function addCredits(
  userId: string,
  amount: number,
  type: string, // topup, subscription, welcome, refund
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
    db.user.update({
      where: { id: userId },
      data: {
        creditBalance: newBalance,
        totalCreditsAdded: totalAdded + amount,
      },
    }),
    db.$executeRaw`INSERT INTO "CreditTransaction" ("id", "userId", "type", "amount", "balance", "description", "metadata", "createdAt")
      VALUES (gen_random_uuid()::text, ${userId}, ${type}, ${amount}, ${newBalance}, ${description}, ${JSON.stringify(metadata)}::jsonb, NOW())`,
  ]);

  return { success: true, newBalance };
}

/**
 * Check if user has enough credits to send a message
 * Returns estimated cost for the cheapest model as minimum threshold
 */
export function getMinimumMessageCost(): number {
  return 0.001; // $0.001 minimum - basically any balance > 0
}

/**
 * Get user's credit info
 */
export async function getUserCredits(userId: string) {
  const user = await db.user.findUnique({
    where: { id: userId },
    select: {
      creditBalance: true,
      totalCreditsAdded: true,
      plan: true,
      trialMessagesUsed: true,
      trialMessagesLimit: true,
    },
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

