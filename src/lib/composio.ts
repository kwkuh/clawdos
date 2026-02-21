const COMPOSIO_V3 = "https://backend.composio.dev/api/v3";
const COMPOSIO_V1 = "https://backend.composio.dev/api/v1";

function getApiKey(): string {
  const key = process.env.COMPOSIO_API_KEY;
  if (!key) throw new Error("COMPOSIO_API_KEY not set");
  return key;
}

async function composioFetch(path: string, options?: RequestInit, base?: string) {
  const res = await fetch(`${base || COMPOSIO_V3}${path}`, {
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

export async function listToolkits(search?: string): Promise<any[]> {
  const params = new URLSearchParams();
  if (search) params.set("search", search);
  const data = await composioFetch(`/toolkits?${params}`);
  return data?.items || data || [];
}

export async function listConnectedAccounts(userId: string): Promise<any[]> {
  const params = new URLSearchParams({ user_id: userId });
  const data = await composioFetch(`/connected_accounts?${params}`);
  return data?.items || data || [];
}

// Find auth config for a toolkit slug (needed for v3 connection initiation)
async function findAuthConfig(toolkitSlug: string): Promise<string | null> {
  try {
    const data = await composioFetch(`/auth_configs?toolkit_slug=${encodeURIComponent(toolkitSlug)}`);
    const configs = data?.items || data || [];
    // Return the first active auth config
    for (const cfg of configs) {
      if (cfg.id || cfg.nano_id) return cfg.id || cfg.nano_id;
    }
    return configs[0]?.id || configs[0]?.nano_id || null;
  } catch {
    return null;
  }
}

export async function initiateConnection(
  userId: string,
  toolkitSlug: string,
  redirectUrl: string
): Promise<{ redirectUrl: string; connectedAccountId: string }> {
  // v3: need auth_config_id first
  const authConfigId = await findAuthConfig(toolkitSlug);

  if (authConfigId) {
    // v3 Connect Link approach
    const data = await composioFetch("/connected_accounts/link", {
      method: "POST",
      body: JSON.stringify({
        auth_config_id: authConfigId,
        user_id: userId,
        redirect_url: redirectUrl,
      }),
    });
    return {
      redirectUrl: data.redirectUrl || data.redirect_url || data.url || "",
      connectedAccountId: data.id || data.connectedAccountId || "",
    };
  }

  // Fallback: try v3 POST /connected_accounts directly with toolkit slug
  try {
    const data = await composioFetch("/connected_accounts", {
      method: "POST",
      body: JSON.stringify({
        auth_config: toolkitSlug,
        user_id: userId,
        redirect_uri: redirectUrl,
      }),
    });
    return {
      redirectUrl: data.redirectUrl || data.redirect_url || data.connectionUrl || "",
      connectedAccountId: data.id || data.connectedAccountId || "",
    };
  } catch {
    // Last resort: try v1 endpoint
    const data = await composioFetch("/connectedAccounts", {
      method: "POST",
      body: JSON.stringify({
        integrationId: toolkitSlug,
        userUuid: userId,
        redirectUri: redirectUrl,
      }),
    }, COMPOSIO_V1);
    return {
      redirectUrl: data.redirectUrl || data.connectionUrl || "",
      connectedAccountId: data.connectedAccountId || data.id || "",
    };
  }
}

export async function deleteConnection(connectionId: string): Promise<void> {
  await composioFetch(`/connected_accounts/${connectionId}`, { method: "DELETE" });
}

export function composioUserId(jarvisUserId: string): string {
  return `jarvis_${jarvisUserId}`;
}
