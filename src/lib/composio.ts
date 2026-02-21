const COMPOSIO_V3 = "https://backend.composio.dev/api/v3";

function getApiKey(): string {
  const key = process.env.COMPOSIO_API_KEY;
  if (!key) throw new Error("COMPOSIO_API_KEY not set");
  return key;
}

async function composioFetch(path: string, options?: RequestInit) {
  const url = `${COMPOSIO_V3}${path}`;
  console.log(`[composio] ${options?.method || "GET"} ${url}`);
  const res = await fetch(url, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      "x-api-key": getApiKey(),
      ...(options?.headers || {}),
    },
  });
  const text = await res.text();
  console.log(`[composio] ${res.status} ${text.slice(0, 300)}`);
  if (!res.ok) {
    throw new Error(`Composio API ${res.status}: ${text}`);
  }
  try {
    return JSON.parse(text);
  } catch {
    throw new Error(`Composio API returned non-JSON: ${text.slice(0, 200)}`);
  }
}

/** GET /api/v3/toolkits */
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

/** GET /api/v3/auth_configs?toolkit_slug=xxx&is_composio_managed=true */
async function findAuthConfigId(toolkitSlug: string): Promise<string | null> {
  try {
    const data = await composioFetch(
      `/auth_configs?toolkit_slug=${encodeURIComponent(toolkitSlug)}&is_composio_managed=true`
    );
    const configs = data?.items || [];
    console.log(`[composio] auth_configs for ${toolkitSlug}: ${configs.length} found`);
    if (configs.length === 0) return null;
    // Prefer ENABLED + OAUTH2 config
    const enabled = configs.filter((c: any) => c.status === "ENABLED");
    const best = enabled.length > 0 ? enabled[0] : configs[0];
    console.log(`[composio] Using auth_config: ${best.id} (${best.auth_scheme}, ${best.status})`);
    return best.id || null;
  } catch (e: any) {
    console.error(`[composio] findAuthConfigId error:`, e.message);
    return null;
  }
}

/**
 * POST /api/v3/connected_accounts/link
 * Returns { redirect_url, connected_account_id, link_token, expires_at }
 */
export async function initiateConnection(
  userId: string,
  toolkitSlug: string,
  callbackUrl: string
): Promise<{ redirectUrl: string; connectedAccountId: string }> {
  const authConfigId = await findAuthConfigId(toolkitSlug);
  if (!authConfigId) {
    throw new Error(`No auth config found for toolkit "${toolkitSlug}". The app may not support managed auth.`);
  }

  console.log(`[composio] Creating connection link: authConfigId=${authConfigId}, userId=${userId}`);
  const data = await composioFetch("/connected_accounts/link", {
    method: "POST",
    body: JSON.stringify({
      auth_config_id: authConfigId,
      user_id: userId,
      callback_url: callbackUrl,
    }),
  });

  const redirectUrl = data.redirect_url || "";
  console.log(`[composio] Got redirect_url: ${redirectUrl.slice(0, 100)}...`);

  return {
    redirectUrl,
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
