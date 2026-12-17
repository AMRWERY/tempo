export default defineEventHandler(async (event) => {
  const db = await requireDb(event);
  unwrap(await db.rpc("overtime_remove", { p_id: idOf(event) }));
  return { ok: true };
});
