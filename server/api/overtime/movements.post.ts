import { toTransaction } from "../../utils/mappers";
import { overtimeMovementSchema } from "../../utils/schemas";

export default defineEventHandler(async (event) => {
  const db = await requireDb(event);
  const m = await bodyOf(event, overtimeMovementSchema);
  // "use" is always a deduction, whatever sign was sent
  const minutes = m.kind === "use" ? -Math.abs(m.minutes) : m.minutes;
  const row = unwrap(
    await db
      .from("transactions")
      .insert({
        date: m.date,
        type: m.kind === "use" ? "overtime_used" : "overtime_adjustment",
        balance_key: "overtime",
        amount: minutes,
        unit: "minutes",
        source: "overtime_movement",
        note: m.note || null,
      })
      .select()
      .single(),
  );
  return toTransaction(row);
});
