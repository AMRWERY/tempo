import type { OvertimeEntry, OvertimeInput, OvertimeMovementInput } from "~/types";

export const useOvertimeStore = defineStore("overtime", () => {
  const fetcher = useRequestFetch();
  const ledger = useLedgerStore();

  const all = ref<OvertimeEntry[]>([]);
  const loaded = ref(false);
  /** id of the entry that was just saved, used for a brief row highlight */
  const lastChangedId = ref<string | null>(null);

  const entries = computed(() =>
    [...all.value].sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt)),
  );

  async function load() {
    try {
      all.value = await fetcher<OvertimeEntry[]>("/api/overtime");
    } finally {
      loaded.value = true;
    }
  }

  const flash = (id: string) => {
    lastChangedId.value = id;
    setTimeout(() => lastChangedId.value === id && (lastChangedId.value = null), 1800);
  };

  /** every mutation changes the ledger too, so refresh both read models */
  const refresh = () => Promise.all([load(), ledger.load()]);

  async function add(input: OvertimeInput): Promise<OvertimeEntry> {
    const entry = await fetcher<OvertimeEntry>("/api/overtime", { method: "POST", body: input });
    await refresh();
    flash(entry.id);
    return entry;
  }

  /** Editing never rewrites history: the server reverses the old amount, then earns the new one. */
  async function update(id: string, input: OvertimeInput) {
    await fetcher(`/api/overtime/${id}`, { method: "PUT", body: input });
    await refresh();
    flash(id);
  }

  async function remove(id: string) {
    await fetcher(`/api/overtime/${id}`, { method: "DELETE" });
    await refresh();
  }

  /** Using banked overtime or a manual correction (signed minutes). */
  async function recordMovement(input: OvertimeMovementInput) {
    await fetcher("/api/overtime/movements", { method: "POST", body: input });
    await ledger.load();
  }

  function reset() {
    all.value = [];
    loaded.value = false;
  }

  // `all` must be returned: Pinia only serializes/hydrates returned refs, otherwise SSR data never reaches the client.
  return { all, entries, loaded, lastChangedId, load, add, update, remove, recordMovement, reset };
});
