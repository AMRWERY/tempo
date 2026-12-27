export default defineEventHandler(async (event) => {
  const db = await requireDb(event);
  const row = unwrapMaybe(await db.from("hubstaff_connections").select("user_id").maybeSingle());
  return { connected: !!row };
});
