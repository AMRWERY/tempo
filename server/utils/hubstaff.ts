import type { H3Event } from "h3";
import type { ApiErrorCode } from "~~/app/types";

const TOKEN_URL = "https://account.hubstaff.com/access_tokens";
const API = "https://api.hubstaff.com/v2";

const fail = (statusCode: number, code: ApiErrorCode, message: string) =>
  createError({ statusCode, statusMessage: message, data: { code } });

/**
 * A valid Hubstaff access token for the signed-in user. Hubstaff rotates the refresh token on every exchange
 * (the old one stops working), so the new one is saved straight away. The access token is cached for its lifetime
 * because the token endpoint allows only 5 exchanges an hour.
 */
export async function hubstaffAccessToken(event: H3Event): Promise<string> {
  const db = await requireDb(event);
  const row = unwrapMaybe(await db.from("hubstaff_connections").select("*").maybeSingle());
  if (!row) throw fail(409, "hubstaff_auth", "Hubstaff is not connected");

  if (row.access_token && row.access_expires_at && new Date(row.access_expires_at).getTime() - Date.now() > 60_000) {
    return row.access_token;
  }

  let res: { access_token: string; refresh_token: string; expires_in: number };
  try {
    res = await $fetch(TOKEN_URL, {
      method: "POST",
      body: new URLSearchParams({ grant_type: "refresh_token", refresh_token: row.refresh_token }),
    });
  } catch (e) {
    const status = (e as { statusCode?: number; status?: number }).statusCode ?? (e as { status?: number }).status;
    console.error("[hubstaff] token exchange failed", status);
    // 400/401: the token is revoked, expired or already replaced; anything else is Hubstaff being unreachable
    throw status === 400 || status === 401
      ? fail(409, "hubstaff_auth", "Hubstaff token rejected")
      : fail(502, "hubstaff_unavailable", "Hubstaff unavailable");
  }

  const expires = new Date(Date.now() + (res.expires_in ?? 3600) * 1000).toISOString();
  const saved = await db
    .from("hubstaff_connections")
    .update({ refresh_token: res.refresh_token, access_token: res.access_token, access_expires_at: expires, updated_at: new Date().toISOString() })
    .eq("user_id", row.user_id);
  if (saved.error) console.error("[hubstaff] could not store the rotated token; reconnect may be needed", saved.error.code);
  return res.access_token;
}

/** GET against the Hubstaff API v2 with the access token. */
export async function hubstaffGet<T>(token: string, path: string, query?: Record<string, string | number | string[]>): Promise<T> {
  try {
    return await $fetch<T>(`${API}${path}`, { headers: { Authorization: `Bearer ${token}` }, query });
  } catch (e) {
    const status = (e as { statusCode?: number; status?: number }).statusCode ?? (e as { status?: number }).status;
    console.error("[hubstaff] request failed", path, status);
    throw status === 401 ? fail(409, "hubstaff_auth", "Hubstaff token rejected") : fail(502, "hubstaff_unavailable", "Hubstaff unavailable");
  }
}
