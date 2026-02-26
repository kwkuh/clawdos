import { db } from "@/lib/db";
import { decrypt } from "@/lib/encryption";
import { writeFile, mkdir } from "fs/promises";
import { existsSync } from "fs";
import path from "path";

const OPENCLAW_DIR = "/root/.openclaw";

/**
 * Write per-agent-dir models.json with the user's BYOK keys
 * Called when user adds/removes API keys
 */
export async function syncUserByokKeys(userId: string) {
  // Get user's active BYOK keys
  const keys = await db.userApiKey.findMany({
    where: { userId, isActive: true },
    select: { provider: true, encryptedKey: true },
  });

  if (keys.length === 0) return;

  // Get admin-configured providers to know base URLs
  let providers: any[] = [];
  try {
    providers = await db.$queryRaw`
      SELECT "name", "baseUrl", "apiType" FROM "Provider" WHERE "isActive" = true
    ` as any[];
  } catch (_e) {
    // If Provider table doesn't exist, use defaults
    providers = [
      { name: "openai", baseUrl: "https://api.openai.com/v1", apiType: "openai-completions" },
      { name: "anthropic", baseUrl: "https://api.anthropic.com/v1", apiType: "anthropic" },
      { name: "google", baseUrl: "https://generativelanguage.googleapis.com/v1beta", apiType: "google" },
    ];
  }

  // Build models.json with user's keys overlaid
  const modelsJson: any = { providers: {} };

  // First, read the default models.json (admin-configured haimaker)
  try {
    const defaultPath = path.join(OPENCLAW_DIR, "agents", "main", "agent", "models.json");
    if (existsSync(defaultPath)) {
      const existing = JSON.parse(require("fs").readFileSync(defaultPath, "utf-8"));
      modelsJson.providers = { ...existing.providers };
    }
  } catch (_e) {}

  // Overlay user's BYOK keys
  for (const key of keys) {
    const decryptedKey = decrypt(key.encryptedKey);
    const provider = providers.find(p => p.name === key.provider);

    if (provider) {
      modelsJson.providers[key.provider] = {
        type: provider.apiType,
        baseUrl: provider.baseUrl,
        apiKey: decryptedKey,
      };
    } else {
      // Default provider configs for common providers
      const defaults: Record<string, { baseUrl: string; type: string }> = {
        openai: { baseUrl: "https://api.openai.com/v1", type: "openai-completions" },
        anthropic: { baseUrl: "https://api.anthropic.com/v1", type: "anthropic" },
        google: { baseUrl: "https://generativelanguage.googleapis.com/v1beta", type: "google" },
        openrouter: { baseUrl: "https://openrouter.ai/api/v1", type: "openai-completions" },
        together: { baseUrl: "https://api.together.xyz/v1", type: "openai-completions" },
        groq: { baseUrl: "https://api.groq.com/openai/v1", type: "openai-completions" },
      };
      const def = defaults[key.provider];
      if (def) {
        modelsJson.providers[key.provider] = {
          type: def.type,
          baseUrl: def.baseUrl,
          apiKey: decryptedKey,
        };
      }
    }
  }

  // Write to all agent dirs
  const agentDirs = ["conv", "user", "main", "test"];
  for (const dir of agentDirs) {
    const agentPath = path.join(OPENCLAW_DIR, "agents", dir, "agent");
    if (!existsSync(agentPath)) {
      await mkdir(agentPath, { recursive: true });
    }
    await writeFile(path.join(agentPath, "models.json"), JSON.stringify(modelsJson, null, 2), "utf-8");
  }

  console.log(`[byok] Synced ${keys.length} BYOK keys for user ${userId}`);
}

