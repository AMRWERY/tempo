export type TransactionType =
  | "overtime_earned"
  | "overtime_used"
  | "overtime_adjustment"
  | "leave_added"
  | "leave_used"
  | "leave_adjustment"
  | "opening_balance"
  | "reversal";

/** "minutes" for overtime, "days" | "hours" for a leave type */
export type TransactionUnit = "minutes" | "days" | "hours";

/** where the movement came from, shown in the details drawer */
export type TransactionSource =
  | "overtime_registration"
  | "overtime_movement"
  | "leave_balances"
  | "correction";

/** One append-only ledger row. Balances are computed by the database, never by the client. */
export interface Transaction {
  id: string;
  ref: string;
  createdAt: string;
  /** effective date, YYYY-MM-DD */
  date: string;
  type: TransactionType;
  /** "overtime" or "leave:<leaveTypeId>" */
  balanceKey: string;
  /** signed amount: minutes for overtime */
  amount: number;
  balanceBefore: number;
  balanceAfter: number;
  unit?: TransactionUnit;
  leaveTypeId?: string;
  /** name at the time of the transaction; the live name is looked up by leaveTypeId */
  leaveTypeName?: string;
  source?: TransactionSource;
  /** overtime entry this row belongs to, when it came from one */
  entryId?: string;
  note?: string;
  reversalOf?: string;
}
