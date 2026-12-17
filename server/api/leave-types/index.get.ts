import { toLeaveType } from "../../utils/mappers";

export default defineEventHandler(async (event) => {
  const db = await requireDb(event);
  const rows = unwrap(await db.from("leave_types").select("*").order("created_at", { ascending: true }));
  return rows.map(toLeaveType);
});
