import { toTransaction } from "../../../utils/mappers";

export default defineEventHandler(async (event) => {
  const db = await requireDb(event);
  return toTransaction(unwrap(await db.rpc("correct_transaction", { p_id: idOf(event) })));
});
