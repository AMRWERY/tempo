export default defineEventHandler(async (event) => {
  const db = await requireDb(event);
  unwrap({ data: true, error: (await db.from("hubstaff_connections").delete().not("user_id", "is", null)).error });
  return { connected: false };
});
