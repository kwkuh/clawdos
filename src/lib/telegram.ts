import fs from "fs";

const SETTINGS_PATH = "/root/.openclaw/clawdos-settings.json";

function getSettings(): any {
  try { return JSON.parse(fs.readFileSync(SETTINGS_PATH, "utf8")); } catch (_e) { return {}; }
}

export function getBotToken(): string {
  return getSettings().telegramBotToken || "";
}

export function setBotToken(token: string) {
  const s = getSettings();
  s.telegramBotToken = token;
  fs.writeFileSync(SETTINGS_PATH, JSON.stringify(s, null, 2));
}

export async function sendTelegramMessage(chatId: string | number, text: string, opts?: { parseMode?: string }) {
  const token = getBotToken();
  if (!token) throw new Error("Telegram bot token not configured");

  // Split long messages (Telegram limit: 4096 chars)
  const chunks: string[] = [];
  let remaining = text;
  while (remaining.length > 0) {
    if (remaining.length <= 4096) { chunks.push(remaining); break; }
    let split = remaining.lastIndexOf("\n", 4096);
    if (split < 100) split = 4096;
    chunks.push(remaining.slice(0, split));
    remaining = remaining.slice(split);
  }

  for (const chunk of chunks) {
    const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: chatId,
        text: chunk,
        parse_mode: opts?.parseMode || "Markdown",
      }),
    });
    if (!res.ok) {
      // Retry without parse_mode if Markdown fails
      if (opts?.parseMode || chunk !== text) {
        await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ chat_id: chatId, text: chunk }),
        });
      }
    }
  }
}

export async function setWebhook(webhookUrl: string): Promise<boolean> {
  const token = getBotToken();
  if (!token) return false;
  const res = await fetch(`https://api.telegram.org/bot${token}/setWebhook`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ url: webhookUrl, allowed_updates: ["message"] }),
  });
  const data = await res.json();
  return data.ok === true;
}

export async function deleteWebhook(): Promise<boolean> {
  const token = getBotToken();
  if (!token) return false;
  const res = await fetch(`https://api.telegram.org/bot${token}/deleteWebhook`, { method: "POST" });
  const data = await res.json();
  return data.ok === true;
}

export async function getBotInfo(): Promise<any> {
  const token = getBotToken();
  if (!token) return null;
  const res = await fetch(`https://api.telegram.org/bot${token}/getMe`);
  const data = await res.json();
  return data.ok ? data.result : null;
}

export async function sendTypingAction(chatId: string | number) {
  const token = getBotToken();
  if (!token) return;
  await fetch(`https://api.telegram.org/bot${token}/sendChatAction`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ chat_id: chatId, action: "typing" }),
  }).catch(() => {});
}
