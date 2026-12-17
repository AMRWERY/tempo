import { defineStore } from "pinia";
import type { Transaction } from "#shared/types";

/**
 * Read model of the append-only ledger. Balances are computed by the database and
 * only ever read here; the only way to change history is a new (linked) row.
 */
export const useLedgerStore = defineStore("ledger", () => {
  const fetcher = useRequestFetch(); // forwards the session cookie during SSR

  const transactions = ref<Transaction[]>([]);
  const loaded = ref(false);
  /** true when the history could not be loaded */
  const loadError = ref(false);

  async function load() {
    try {
      transactions.value = await fetcher<Transaction[]>("/api/ledger");
      loadError.value = false;
    } catch {
      loadError.value = true;
    } finally {
      loaded.value = true;
    }
  }

  const round = (n: number) => Math.round(n * 1000) / 1000;
  const balanceOf = (key: string) =>
    round(transactions.value.filter((t) => t.balanceKey === key).reduce((sum, t) => sum + t.amount, 0));

  const overtimeBalance = computed(() => balanceOf("overtime"));

  /** Append a linked reversal for a transaction. Returns the new ledger row. */
  async function correct(id: string): Promise<Transaction> {
    const created = await fetcher<Transaction>(`/api/transactions/${id}/correct`, { method: "POST" });
    // a correction can also remove an overtime entry, so refresh both
    await Promise.all([load(), useOvertimeStore().load()]);
    return created;
  }

  function reset() {
    transactions.value = [];
    loaded.value = false;
    loadError.value = false;
  }

  return { transactions, loaded, loadError, overtimeBalance, balanceOf, load, correct, reset };
});
