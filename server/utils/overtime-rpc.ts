import type { OvertimeInput } from "#shared/types";
import type { OvertimeRpcArgs } from "#shared/types/database.types";

export const toRpcArgs = (i: OvertimeInput): OvertimeRpcArgs => ({
  p_date: i.date,
  p_method: i.method,
  p_start: i.method === "range" ? (i.start ?? null) : null,
  p_end: i.method === "range" ? (i.end ?? null) : null,
  p_overnight: i.method === "range" ? !!i.overnight : false,
  p_break: i.method === "range" ? i.breakMin : 0,
  p_duration: i.duration,
  p_notes: i.notes,
});
