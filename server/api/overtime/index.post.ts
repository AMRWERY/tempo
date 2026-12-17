import { toEntry } from "../../utils/mappers";
import { overtimeInputSchema } from "../../utils/schemas";
import { toRpcArgs } from "../../utils/overtime-rpc";

export default defineEventHandler(async (event) => {
  const db = await requireDb(event);
  const input = await bodyOf(event, overtimeInputSchema);
  return toEntry(unwrap(await db.rpc("overtime_add", toRpcArgs(input))));
});
