import { defineStore } from "pinia";

export type TransactionType =
  | "overtime_earned"
  | "overtime_used"
  | "overtime_adjustment"
  | "leave_added"
  | "leave_used"
  | "leave_adjustment"
  | "opening_balance"
  | "reversal";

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
  /** "minutes" for overtime, "days" | "hours" for a leave type */
  unit?: "minutes" | "days" | "hours";
  leaveTypeId?: string;
  /** name at the time of the transaction; the live name is looked up by leaveTypeId */
  leaveTypeName?: string;
  /** where the movement came from, shown in the details drawer */
  source?: "overtime_registration" | "overtime_movement" | "leave_balances" | "correction";
  /** overtime entry this row belongs to, when it came from one */
  entryId?: string;
  note?: string;
  reversalOf?: string;
}

export type NewTransaction = Omit<
  Transaction,
  "id" | "ref" | "createdAt" | "balanceBefore" | "balanceAfter"
>;

/**
 * Append-only ledger. It is the single source of truth for every balance:
 * nothing here is ever edited or removed, corrections are new rows.
 */
export const useLedgerStore = defineStore("ledger", () => {
  /** true when the saved history could not be read (corrupt or blocked storage) */
  const loadError = ref(false);
  const transactions = useLocalStorage<Transaction[]>("tempo:ledger", [], {
    initOnMounted: true,
    onError: () => (loadError.value = true),
  });

  // leave amounts can be decimals: keep sums free of float noise
  const round = (n: number) => Math.round(n * 1000) / 1000;

  const balanceOf = (key: string) =>
    round(
      transactions.value.filter((t) => t.balanceKey === key).reduce((sum, t) => sum + t.amount, 0),
    );

  const overtimeBalance = computed(() => balanceOf("overtime"));

  function append(input: NewTransaction): Transaction {
    const before = balanceOf(input.balanceKey);
    const tx: Transaction = {
      ...input,
      id: crypto.randomUUID(),
      ref: `TX-${String(transactions.value.length + 1).padStart(5, "0")}`,
      createdAt: new Date().toISOString(),
      balanceBefore: before,
      balanceAfter: round(before + input.amount),
    };
    transactions.value = [...transactions.value, tx];
    return tx;
  }

  return { loadError, transactions, overtimeBalance, balanceOf, append };
});
