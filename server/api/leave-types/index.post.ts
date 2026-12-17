import { toLeaveType } from "../../utils/mappers";
import { leaveTypeCreateSchema } from "../../utils/schemas";

export default defineEventHandler(async (event) => {
  const db = await requireDb(event);
  const i = await bodyOf(event, leaveTypeCreateSchema);
  const row = unwrap(
    await db.rpc("leave_type_create", {
      p_name: i.name,
      p_unit: i.unit,
      p_description: i.description,
      p_color: i.color,
      p_opening: i.opening,
    }),
  );
  return toLeaveType(row);
});
