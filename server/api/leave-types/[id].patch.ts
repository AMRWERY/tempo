import { toLeaveType } from "../../utils/mappers";
import { leaveTypePatchSchema } from "../../utils/schemas";

export default defineEventHandler(async (event) => {
  const db = await requireDb(event);
  const id = idOf(event);
  const { unit, ...rest } = await bodyOf(event, leaveTypePatchSchema);

  // The unit is locked once the ledger holds rows for this type (balance-safe).
  const used = unwrap(await db.from("transactions").select("id").eq("leave_type_id", id).limit(1));
  const patch = { ...rest, ...(unit && !used.length ? { unit } : {}) };

  const row = unwrapMaybe(await db.from("leave_types").update(patch).eq("id", id).select().maybeSingle());
  if (!row) throw createError({ statusCode: 404, statusMessage: "Not found", data: { code: "not_found" } });
  return toLeaveType(row);
});
