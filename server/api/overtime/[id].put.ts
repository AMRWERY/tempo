import { toEntry } from "../../utils/mappers";
import { overtimeInputSchema } from "../../utils/schemas";
import { toRpcArgs } from "../../utils/overtime-rpc";

export default defineEventHandler(async (event) => {
  const db = await requireDb(event);
  const id = idOf(event);
  const input = await bodyOf(event, overtimeInputSchema);
  return toEntry(unwrap(await db.rpc("overtime_update", { p_id: id, ...toRpcArgs(input) })));
});
