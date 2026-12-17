import { toLeaveType } from "../../utils/mappers";
import { leaveTakenSchema } from "../../utils/schemas";

export default defineEventHandler(async (event) => {
  const db = await requireDb(event);
  const i = await bodyOf(event, leaveTakenSchema);
  const row = unwrap(
    await db.rpc("leave_taken_create", {
      p_name: i.name,
      p_description: i.description,
      p_color: i.color,
      p_start: i.start,
      p_end: i.end,
      p_days: i.days,
    }),
  );
  return toLeaveType(row);
});
