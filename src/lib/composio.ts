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
  if (!res.ok) {
    console.error(`[composio] ${res.status} ${text.slice(0, 500)}`);
    throw new Error(`Composio ${res.status}: ${text.slice(0, 200)}`);
  }
  try {
    return JSON.parse(text);
  } catch {
    throw new Error(`Composio non-JSON response: ${text.slice(0, 200)}`);
  }
}

/** GET /api/v3/toolkits */
export async function listToolkits(search?: string): Promise<any[]> {
  const params = new URLSearchParams();
  if (search && search.trim().length >= 3) params.set("search", search.trim());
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

/**
 * Find auth_config_id for a toolkit.
 * Try with is_composio_managed=true first, fall back to unfiltered.
 */
async function findAuthConfigId(toolkitSlug: string): Promise<string | null> {
  const slug = (toolkitSlug || "").trim();
  if (!slug) {
    console.error("[composio] findAuthConfigId called with empty slug");
    return null;
  }

  for (const managed of [true, false]) {
    try {
      const qs = new URLSearchParams({ toolkit_slug: slug });
      if (managed) qs.set("is_composio_managed", "true");
      console.log(`[composio] GET /auth_configs?${qs}`);
      const data = await composioFetch(`/auth_configs?${qs}`);
      const configs: any[] = data?.items || [];
      console.log(`[composio] auth_configs for "${slug}" (managed=${managed}): ${configs.length} found`);
      if (configs.length === 0) continue;

      // Prefer ENABLED configs
      const enabled = configs.filter((c: any) => c.status === "ENABLED");
      const pick = enabled.length > 0 ? enabled[0] : configs[0];
      console.log(`[composio] Using auth_config: id=${pick.id} scheme=${pick.auth_scheme} status=${pick.status}`);
      return pick.id || null;
    } catch (e: any) {
      console.error(`[composio] findAuthConfigId error (managed=${managed}):`, e.message);
    }
  }
  return null;
}

/**
 * POST /api/v3/connected_accounts/link
 * Response 201: { redirect_url, connected_account_id, link_token, expires_at }
 */
export async function initiateConnection(
  userId: string,
  toolkitSlug: string,
  callbackUrl: string
): Promise<{ redirectUrl: string; connectedAccountId: string }> {
  const slug = (toolkitSlug || "").trim();
  console.log(`[composio] initiateConnection: userId=${userId} toolkit="${slug}" callback=${callbackUrl}`);

  const authConfigId = await findAuthConfigId(slug);
  if (!authConfigId) {
    throw new Error(
      `No auth config found for toolkit "${slug}". ` +
      `Check your Composio dashboard (platform.composio.dev) → Auth Configs tab ` +
      `to verify auth configs exist for this toolkit.`
    );
  }

  const body = {
    auth_config_id: authConfigId,
    user_id: userId,
    callback_url: callbackUrl,
  };
  console.log(`[composio] POST /connected_accounts/link`, JSON.stringify(body));
  const data = await composioFetch("/connected_accounts/link", {
    method: "POST",
    body: JSON.stringify(body),
  });

  const redirectUrl = data.redirect_url || "";
  if (!redirectUrl) {
    console.error(`[composio] No redirect_url in response:`, JSON.stringify(data).slice(0, 300));
    throw new Error("Composio returned no redirect URL");
  }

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
