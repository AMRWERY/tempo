import type { LeaveColor, LeaveType, OvertimeEntry, Transaction, TransactionSource, TransactionType } from "#shared/types";
import type { LeaveTypeRow, OvertimeEntryRow, TransactionRow } from "#shared/types/database.types";

const hhmm = (t: string | null) => (t ? t.slice(0, 5) : undefined);

export const toTransaction = (r: TransactionRow): Transaction => ({
  id: r.id,
  ref: r.ref,
  createdAt: r.created_at,
  date: r.date,
  type: r.type as TransactionType,
  balanceKey: r.balance_key,
  amount: Number(r.amount),
  balanceBefore: Number(r.balance_before),
  balanceAfter: Number(r.balance_after),
  unit: r.unit,
  leaveTypeId: r.leave_type_id ?? undefined,
  leaveTypeName: r.leave_type_name ?? undefined,
  source: (r.source as TransactionSource | null) ?? undefined,
  entryId: r.entry_id ?? undefined,
  note: r.note ?? undefined,
  reversalOf: r.reversal_of ?? undefined,
});

export const toEntry = (r: OvertimeEntryRow): OvertimeEntry => ({
  id: r.id,
  date: r.date,
  method: r.method,
  start: hhmm(r.start_time),
  end: hhmm(r.end_time),
  overnight: r.overnight,
  breakMin: r.break_min,
  duration: r.duration,
  notes: r.notes,
  createdAt: r.created_at,
});

export const toLeaveType = (r: LeaveTypeRow): LeaveType => ({
  id: r.id,
  name: r.name,
  unit: r.unit,
  description: r.description,
  color: r.color as LeaveColor,
  createdAt: r.created_at,
});
