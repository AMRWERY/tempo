import { toTransaction } from "../../../utils/mappers";
import { leaveMovementSchema } from "../../../utils/schemas";

export default defineEventHandler(async (event) => {
  const db = await requireDb(event);
  const id = idOf(event);
  const m = await bodyOf(event, leaveMovementSchema);

  const type = unwrapMaybe(await db.from("leave_types").select("id,name,unit").eq("id", id).maybeSingle());
  if (!type) throw createError({ statusCode: 404, statusMessage: "Not found", data: { code: "not_found" } });

  // add: +amount, use: -amount, adjust: as sent. The database refuses a negative balance.
  const amount = m.kind === "use" ? -Math.abs(m.amount) : m.kind === "add" ? Math.abs(m.amount) : m.amount;
  const row = unwrap(
    await db
      .from("transactions")
      .insert({
        date: m.date,
        type: { add: "leave_added", use: "leave_used", adjust: "leave_adjustment" }[m.kind],
        balance_key: `leave:${type.id}`,
        amount,
        unit: type.unit,
        leave_type_id: type.id,
        leave_type_name: type.name,
        source: "leave_balances",
        note: m.note || null,
      })
      .select()
      .single(),
  );
  return toTransaction(row);
});
