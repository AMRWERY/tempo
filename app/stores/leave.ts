import { defineStore } from "pinia";
import type {
  LeaveMovementInput,
  LeaveStats,
  LeaveTotal,
  LeaveType,
  LeaveTypeCreateInput,
  LeaveTypeInput,
  LeaveUnit,
} from "#shared/types";

const round = (n: number) => Math.round(n * 1000) / 1000;

export const useLeaveStore = defineStore("leave", () => {
  const fetcher = useRequestFetch();
  const ledger = useLedgerStore();

  const types = ref<LeaveType[]>([]);
  const loaded = ref(false);
  const lastChangedId = ref<string | null>(null);

  const key = (id: string) => `leave:${id}`;

  async function load() {
    try {
      types.value = await fetcher<LeaveType[]>("/api/leave-types");
    } finally {
      loaded.value = true;
    }
  }

  /** Every figure is derived from the ledger, so each number can be explained by its transactions. */
  const statsOf = (id: string): LeaveStats => {
    const rows = ledger.transactions.filter((t) => t.balanceKey === key(id));
    const sum = (kinds: string[]) => round(rows.filter((t) => kinds.includes(t.type)).reduce((s, t) => s + t.amount, 0));
    return {
      opening: sum(["opening_balance"]),
      additions: sum(["leave_added"]),
      used: sum(["leave_used"]),
      adjustments: sum(["leave_adjustment", "reversal"]),
      available: round(rows.reduce((s, t) => s + t.amount, 0)),
    };
  };

  /** One total per unit: days and hours are never added together. */
  const totals = computed<LeaveTotal[]>(() =>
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

  const hasTransactions = (id: string) => ledger.transactions.some((t) => t.balanceKey === key(id));

  async function addType(input: LeaveTypeCreateInput): Promise<LeaveType> {
    const type = await fetcher<LeaveType>("/api/leave-types", { method: "POST", body: input });
    await Promise.all([load(), ledger.load()]);
    flash(type.id);
    return type;
  }

  /** Name, description and colour are always editable; the server keeps the unit once the type has transactions. */
  async function updateType(id: string, patch: Partial<LeaveTypeInput>) {
    await fetcher(`/api/leave-types/${id}`, { method: "PATCH", body: patch });
    await load();
    flash(id);
  }

  async function record(type: LeaveType, input: LeaveMovementInput) {
    await fetcher(`/api/leave-types/${type.id}/movements`, { method: "POST", body: input });
    await ledger.load();
    flash(type.id);
  }

  const nameOf = (tx: { leaveTypeId?: string; leaveTypeName?: string }) =>
    types.value.find((x) => x.id === tx.leaveTypeId)?.name ?? tx.leaveTypeName;

  function reset() {
    types.value = [];
    loaded.value = false;
  }

  return { types, totals, loaded, lastChangedId, load, statsOf, hasTransactions, addType, updateType, record, nameOf, reset };
});
