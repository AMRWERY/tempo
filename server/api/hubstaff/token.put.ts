import { z } from "zod";

const schema = z.object({ token: z.string().trim().min(20).max(8000) });

/** Save (or replace) the personal-access-token refresh token. It is never sent back to the browser. */
export default defineEventHandler(async (event) => {
  const db = await requireDb(event);
  const { token } = await bodyOf(event, schema);
  unwrap(
    await db
      .from("hubstaff_connections")
      .upsert({ refresh_token: token, access_token: null, access_expires_at: null, updated_at: new Date().toISOString() } as never, { onConflict: "user_id" })
      .select("user_id")
      .single(),
  );
  return { connected: true };
});
