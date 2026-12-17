/** Loads (and clears) the three read models that every screen needs. */
export function useBootstrap() {
  const ledger = useLedgerStore();
  const overtime = useOvertimeStore();
  const leave = useLeaveStore();

  const loaded = computed(() => ledger.loaded && overtime.loaded && leave.loaded);
  const refresh = () => Promise.all([ledger.load(), overtime.load(), leave.load()]);
  const ensure = () => (loaded.value ? Promise.resolve() : refresh());
  const reset = () => {
    ledger.reset();
    overtime.reset();
    leave.reset();
  };

  return { loaded, refresh, ensure, reset };
}
