import { toEntry } from "../../utils/mappers";

export default defineEventHandler(async (event) => {
  const db = await requireDb(event);
  const rows = unwrap(await db.from("overtime_entries").select("*").is("deleted_at", null).order("date", { ascending: false }));
  return rows.map(toEntry);
});
