import { readFile, writeFile, mkdir } from "fs/promises";
import { existsSync } from "fs";
import path from "path";

const OPENCLAW_DIR = "/root/.openclaw";

export async function provisionAgent(
  userId: string,
  opts: { aiMode: string; apiKey?: string }
) {
  // Read the template models.json from the main agent
  const templatePath = path.join(OPENCLAW_DIR, "agents", "main", "agent", "models.json");
  let modelsJson: string;

  try {
    modelsJson = await readFile(templatePath, "utf-8");
  } catch {
    console.warn("No template models.json found, skipping provisioning");
    return;
  }

  // Create per-user agent directory
  const agentDirs = ["conv", "user", "main", "test"];
  for (const dir of agentDirs) {
    const agentPath = path.join(OPENCLAW_DIR, "agents", dir, "agent");
    if (!existsSync(agentPath)) {
      await mkdir(agentPath, { recursive: true });
    }

    const modelsPath = path.join(agentPath, "models.json");
    if (!existsSync(modelsPath)) {
      await writeFile(modelsPath, modelsJson, "utf-8");
    }
  }

  console.log(`Agent provisioned for user ${userId}`);
}

