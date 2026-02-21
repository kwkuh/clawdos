const COMPOSIO_V3 = "https://backend.composio.dev/api/v3";

function getApiKey(): string {
  const key = process.env.COMPOSIO_API_KEY;
  if (!key) throw new Error("COMPOSIO_API_KEY not set");
  return key;
}

async function composioFetch(path: string, options?: RequestInit) {
  const res = await fetch(`${COMPOSIO_V3}${path}`, {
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

/** GET /api/v3/toolkits — search by name/slug/description (min 3 chars) */
export async function listToolkits(search?: string): Promise<any[]> {
  const params = new URLSearchParams();
  if (search && search.length >= 3) params.set("search", search);
  params.set("limit", "1000");
  const data = await composioFetch(`/toolkits?${params}`);
  return data?.items || [];
}

/** GET /api/v3/connected_accounts?user_ids=xxx */
export async function listConnectedAccounts(userId: string): Promise<any[]> {
  const params = new URLSearchParams({ user_ids: userId });
  const data = await composioFetch(`/connected_accounts?${params}`);
  return data?.items || [];
}

/** GET /api/v3/auth_configs?toolkit_slug=xxx — find auth config for a toolkit */
async function findAuthConfigId(toolkitSlug: string): Promise<string | null> {
  try {
    const data = await composioFetch(
      `/auth_configs?toolkit_slug=${encodeURIComponent(toolkitSlug)}`
    );
    const configs = data?.items || [];
    if (configs.length === 0) return null;
    return configs[0].id || null;
  } catch {
    return null;
  }
}

/**
 * POST /api/v3/connected_accounts/link
 * Creates a hosted auth link session.
 * Returns { redirect_url, connected_account_id }
 */
export async function initiateConnection(
  userId: string,
  toolkitSlug: string,
  callbackUrl: string
): Promise<{ redirectUrl: string; connectedAccountId: string }> {
  const authConfigId = await findAuthConfigId(toolkitSlug);
  if (!authConfigId) {
    throw new Error(`No auth config found for toolkit "${toolkitSlug}"`);
  }

  const data = await composioFetch("/connected_accounts/link", {
    method: "POST",
    body: JSON.stringify({
      auth_config_id: authConfigId,
      user_id: userId,
      callback_url: callbackUrl,
    }),
  });

  return {
    redirectUrl: data.redirect_url || "",
    connectedAccountId: data.connected_account_id || "",
  };
}

/** DELETE /api/v3/connected_accounts/{nanoid} */
export async function deleteConnection(nanoid: string): Promise<void> {
  await composioFetch(`/connected_accounts/${nanoid}`, { method: "DELETE" });
}

export function composioUserId(jarvisUserId: string): string {
  return `jarvis_${jarvisUserId}`;
}
