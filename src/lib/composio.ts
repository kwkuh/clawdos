const COMPOSIO_BASE = "https://backend.composio.dev/api/v1";

function getApiKey(): string {
  const key = process.env.COMPOSIO_API_KEY;
  if (!key) throw new Error("COMPOSIO_API_KEY not set");
  return key;
}

async function composioFetch(path: string, options?: RequestInit) {
  const res = await fetch(`${COMPOSIO_BASE}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      "x-api-key": getApiKey(),
      ...(options?.headers || {}),
    },
  });
  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Composio API ${res.status}: ${body}`);
  }
  return res.json();
}

export async function listApps(search?: string): Promise<any[]> {
  const params = new URLSearchParams();
  if (search) params.set("search", search);
  const data = await composioFetch(`/apps?${params}`);
  return data?.items || data || [];
}

export async function listConnectedAccounts(entityId: string): Promise<any[]> {
  const data = await composioFetch(`/connectedAccounts?user_uuid=${entityId}`);
  return data?.items || data || [];
}

export async function initiateConnection(
  entityId: string,
  appName: string,
  redirectUrl: string
): Promise<{ redirectUrl: string; connectedAccountId: string }> {
  const data = await composioFetch("/connectedAccounts", {
    method: "POST",
    body: JSON.stringify({
      integrationId: appName,
      userUuid: entityId,
      redirectUri: redirectUrl,
    }),
  });
  return {
    redirectUrl: data.redirectUrl || data.connectionUrl || "",
    connectedAccountId: data.connectedAccountId || data.id || "",
  };
}

export async function deleteConnection(connectionId: string): Promise<void> {
  await composioFetch(`/connectedAccounts/${connectionId}`, { method: "DELETE" });
}

export function composioUserId(jarvisUserId: string): string {
  return `jarvis_${jarvisUserId}`;
}
