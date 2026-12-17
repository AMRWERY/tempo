import { defineStore } from "pinia";

export interface OvertimeEntry {
  id: string;
  /** YYYY-MM-DD */
  date: string;
  method: "range" | "manual";
  start?: string;
  end?: string;
  overnight?: boolean;
  breakMin: number;
  /** minutes, > 0 */
  duration: number;
  notes: string;
  createdAt: string;
  deletedAt?: string;
}

export type OvertimeInput = Omit<OvertimeEntry, "id" | "createdAt" | "deletedAt">;

export const useOvertimeStore = defineStore("overtime", () => {
  const ledger = useLedgerStore();
  const all = useLocalStorage<OvertimeEntry[]>("tempo:overtime", [], {
    initOnMounted: true,
  });
  /** id of the entry that was just saved, used for a brief row highlight */
  const lastChangedId = ref<string | null>(null);

  const entries = computed(() =>
    all.value
      .filter((e) => !e.deletedAt)
      .sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt)),
  );

  const flash = (id: string) => {
    lastChangedId.value = id;
    setTimeout(() => {
      if (lastChangedId.value === id) lastChangedId.value = null;
    }, 1800);
  };

  function add(input: OvertimeInput): OvertimeEntry {
    const entry: OvertimeEntry = {
      ...input,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
    };
    all.value = [...all.value, entry];
    ledger.append({
      source: "overtime_registration",
      entryId: entry.id,
      date: entry.date,
      type: "overtime_earned",
      balanceKey: "overtime",
      amount: entry.duration,
      note: entry.notes || undefined,
    });
    flash(entry.id);
    return entry;
  }

  /** Editing never rewrites history: reverse the old amount, then earn the new one. */
  function update(id: string, input: OvertimeInput) {
    const old = all.value.find((e) => e.id === id);
    if (!old) return;
    ledger.append({
      source: "overtime_registration",
      date: input.date,
      type: "reversal",
      balanceKey: "overtime",
      amount: -old.duration,
      note: `edit:${old.date}`,
    });
    ledger.append({
      source: "overtime_registration",
      entryId: id,
      date: input.date,
      type: "overtime_earned",
      balanceKey: "overtime",
      amount: input.duration,
      note: input.notes || undefined,
    });
    all.value = all.value.map((e) => (e.id === id ? { ...e, ...input } : e));
    flash(id);
  }

  function remove(id: string, link?: { reversalOf: string; note: string; source: "correction" }) {
    const old = all.value.find((e) => e.id === id);
    if (!old || old.deletedAt) return;
    ledger.append({
      source: "overtime_registration",
      date: todayISO(),
      type: "reversal",
      balanceKey: "overtime",
      amount: -old.duration,
      note: `delete:${old.date}`,
      ...link,
    });
    all.value = all.value.map((e) =>
      e.id === id ? { ...e, deletedAt: new Date().toISOString() } : e,
    );
  }

  /** Using banked overtime or a manual correction. `minutes` is signed; the ledger row carries the reason. */
  function recordMovement(kind: "use" | "adjust", p: { date: string; minutes: number; note: string }) {
    ledger.append({
      source: "overtime_movement",
      date: p.date,
      type: kind === "use" ? "overtime_used" : "overtime_adjustment",
      balanceKey: "overtime",
      amount: p.minutes,
      note: p.note || undefined,
    });
  }

  return { entries, lastChangedId, add, update, remove, recordMovement };
});
