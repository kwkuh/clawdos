import { Composio } from "@composio/core";

// Singleton — one client per server lifecycle
let _client: Composio | null = null;

export function getComposio(): Composio {
  if (!_client) {
    const apiKey = process.env.COMPOSIO_API_KEY;
    if (!apiKey) throw new Error("COMPOSIO_API_KEY not set");
    _client = new Composio({ apiKey });
  }
  return _client;
}

/**
 * Map Jarvis.md userId → Composio entity (isolated per user)
 * All tool calls and OAuth connections are namespaced under this ID.
 */
export function composioUserId(jarvisUserId: string): string {
  return `jarvis_${jarvisUserId}`;
}
