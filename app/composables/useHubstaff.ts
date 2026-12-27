export interface HubstaffDay {
  date: string;
  /** minutes tracked in Hubstaff */
  worked: number;
  /** overtime that day under the 7-hour rule (≤ 0 means none) */
  overtime: number;
}

/** Hubstaff connection state and the current work month's tracked days, shared by the Overtime and Hubstaff pages. */
export function useHubstaff() {
  const { t } = useI18n();
  const toast = useToast();

  const connected = useState<boolean | null>("hubstaff-connected", () => null);
  const days = useState<HubstaffDay[] | null>("hubstaff-days", () => null);
  const loadedAt = useState("hubstaff-loaded-at", () => 0);
  const loading = ref(false);

  const errorKey = (e: unknown) => {
    const code = apiErrorCode(e);
    return code === "hubstaff_auth" ? "hubstaff.error.auth" : code === "hubstaff_unavailable" ? "hubstaff.error.unavailable" : "common.error";
  };

  async function loadStatus() {
    connected.value = (await $fetch<{ connected: boolean }>("/api/hubstaff/status")).connected;
    return connected.value;
  }

  async function load({ quiet = false } = {}) {
    loading.value = true;
    try {
      const today = todayISO();
      const period = workPeriod(today);
      const stop = period.end < today ? period.end : today;
      const res = await $fetch<{ days: { date: string; minutes: number }[] }>("/api/hubstaff/days", { query: { start: period.start, end: stop } });
      days.value = res.days
        .map((d) => ({ date: d.date, worked: d.minutes, overtime: overtimeFromWorked(d.minutes, d.date) }))
        .sort((a, b) => b.date.localeCompare(a.date));
      loadedAt.value = Date.now();
    } catch (e) {
      if (!quiet) toast.error(t(errorKey(e)));
      if (apiErrorCode(e) === "hubstaff_auth") connected.value = false;
    } finally {
      loading.value = false;
    }
  }

  /** Load once on a page visit; reuse the data for 5 minutes (Hubstaff's API is rate limited). */
  async function ensure() {
    if (connected.value === null) await loadStatus().catch(() => (connected.value = false));
    if (connected.value && (!days.value || Date.now() - loadedAt.value > 5 * 60_000)) await load({ quiet: true });
  }

  return { connected, days, loading, errorKey, loadStatus, load, ensure };
}
