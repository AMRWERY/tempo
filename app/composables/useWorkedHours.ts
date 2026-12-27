/**
 * Total minutes worked (Sun–Thu) in each work month, keyed by the month's start date.
 * Kept on this device; the ledger itself only receives registered overtime entries.
 */
export function useWorkedHours() {
  // initOnMounted: the server has no localStorage, so the first client render must match it
  const all = useLocalStorage<Record<string, number>>("tempo-worked-by-period", {}, { initOnMounted: true });

  const get = (periodStart: string) => all.value[periodStart] ?? 0;
  const set = (periodStart: string, minutes: number) => {
    const next = { ...all.value };
    if (minutes > 0) next[periodStart] = Math.round(minutes);
    else delete next[periodStart];
    all.value = next;
  };

  return { all, get, set };
}
