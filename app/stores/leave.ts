import { defineStore } from "pinia";

export type LeaveUnit = "days" | "hours";
export type LeaveAction = "add" | "use" | "adjust";

export type LeaveColor = "none" | "primary" | "positive" | "warning" | "danger" | "info";

export interface LeaveType {
  id: string;
  name: string;
  unit: LeaveUnit;
  description: string;
  color: LeaveColor;
  createdAt: string;
}

export interface LeaveStats {
  opening: number;
  additions: number;
  used: number; // negative or zero
  adjustments: number;
  available: number;
}

const round = (n: number) => Math.round(n * 1000) / 1000;

export const useLeaveStore = defineStore("leave", () => {
  const ledger = useLedgerStore();
  const types = useLocalStorage<LeaveType[]>("tempo:leave-types", [], { initOnMounted: true });
  const lastChangedId = ref<string | null>(null);

  const key = (id: string) => `leave:${id}`;

  /** Every figure is derived from the ledger, so each number can be explained by its transactions. */
  const statsOf = (id: string): LeaveStats => {
    const rows = ledger.transactions.filter((t) => t.balanceKey === key(id));
    const sum = (types: string[]) => round(rows.filter((t) => types.includes(t.type)).reduce((s, t) => s + t.amount, 0));
    return {
      opening: sum(["opening_balance"]),
      additions: sum(["leave_added"]),
      used: sum(["leave_used"]),
      adjustments: sum(["leave_adjustment", "reversal"]),
      available: round(rows.reduce((s, t) => s + t.amount, 0)),
    };
  };

  const totals = computed(() =>
    (["days", "hours"] as LeaveUnit[])
      .map((unit) => {
        const ofUnit = types.value.filter((x) => x.unit === unit);
        return { unit, count: ofUnit.length, total: round(ofUnit.reduce((s, x) => s + statsOf(x.id).available, 0)) };
      })
      .filter((g) => g.count > 0),
  );

  const flash = (id: string) => {
    lastChangedId.value = id;
    setTimeout(() => lastChangedId.value === id && (lastChangedId.value = null), 1800);
  };

  function addType(input: { name: string; unit: LeaveUnit; opening: number; description: string; color: LeaveColor }) {
    const type: LeaveType = {
      id: crypto.randomUUID(),
      name: input.name,
      unit: input.unit,
      description: input.description,
      color: input.color,
      createdAt: new Date().toISOString(),
    };
    types.value = [...types.value, type];
    if (input.opening > 0) {
      ledger.append({
        source: "leave_balances",
        date: todayISO(),
        type: "opening_balance",
        balanceKey: key(type.id),
        amount: input.opening,
        unit: type.unit,
        leaveTypeId: type.id,
        leaveTypeName: type.name,
      });
    }
    flash(type.id);
    return type;
  }

  const hasTransactions = (id: string) => ledger.transactions.some((t) => t.balanceKey === key(id));

  /** Name, description and colour are always editable; the unit only while the ledger has no rows for this type. */
  function updateType(id: string, patch: Partial<Pick<LeaveType, "name" | "description" | "color" | "unit">>) {
    const { unit, ...safe } = patch;
    types.value = types.value.map((x) =>
      x.id === id ? { ...x, ...safe, ...(unit && !hasTransactions(id) ? { unit } : {}) } : x,
    );
    flash(id);
  }

  /** `amount` is signed: positive adds to the balance, negative deducts. */
  function record(type: LeaveType, kind: LeaveAction, p: { date: string; amount: number; note: string }) {
    ledger.append({
      source: "leave_balances",
      date: p.date,
      type: { add: "leave_added", use: "leave_used", adjust: "leave_adjustment" }[kind] as "leave_added",
      balanceKey: key(type.id),
      amount: p.amount,
      unit: type.unit,
      leaveTypeId: type.id,
      leaveTypeName: type.name,
      note: p.note || undefined,
    });
    flash(type.id);
  }

  return { types, totals, lastChangedId, statsOf, hasTransactions, addType, updateType, record, nameOf: (tx: { leaveTypeId?: string; leaveTypeName?: string }) => types.value.find((x) => x.id === tx.leaveTypeId)?.name ?? tx.leaveTypeName };
});
