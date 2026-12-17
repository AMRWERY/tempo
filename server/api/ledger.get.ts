import { toTransaction } from "../utils/mappers";

export default defineEventHandler(async (event) => {
  const db = await requireDb(event);
  const rows = unwrap(await db.from("transactions").select("*").order("created_at", { ascending: true }));
  return rows.map(toTransaction);
});
