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
  /** first date the loaded days reach back to */
  /** the calendar day the data was fetched on: yesterday's data is never reused */
  const loadedOn = useState("hubstaff-loaded-on", () => "");
  const loadedFrom = useState("hubstaff-loaded-from", () => "");
  const loading = ref(false);
  /** i18n key of the last failed fetch (null when the last fetch worked) */
  const error = useState<string | null>("hubstaff-error", () => null);

  const errorKey = (e: unknown) => {
    const code = apiErrorCode(e);
    return code === "hubstaff_auth" ? "hubstaff.error.auth" : code === "hubstaff_unavailable" ? "hubstaff.error.unavailable" : "common.error";
  };

  async function loadStatus() {
    connected.value = (await $fetch<{ connected: boolean }>("/api/hubstaff/status")).connected;
    return connected.value;
  }

  /** start date of the work month `months - 1` months before the current one */
  const sinceMonths = (months: number) => {
    let p = workPeriod(todayISO());
    for (let i = 1; i < months; i++) p = previousWorkPeriod(p.start);
    return p.start;
  };

  async function load({ quiet = false, months = 1 } = {}) {
    loading.value = true;
    try {
      const today = todayISO();
      const start = sinceMonths(months);
      const period = workPeriod(today);
      const stop = period.end < today ? period.end : today;
      const res = await $fetch<{ days: { date: string; minutes: number }[] }>("/api/hubstaff/days", { query: { start, end: stop } });
      loadedFrom.value = start;
      days.value = res.days
        .filter((d) => d.date >= WORK.hubstaffFrom && !(WORK.hubstaffSkip as readonly string[]).includes(d.date))
        .map((d) => ({ date: d.date, worked: d.minutes, overtime: overtimeFromWorked(d.minutes, d.date) }))
        .sort((a, b) => b.date.localeCompare(a.date));
      loadedAt.value = Date.now();
      loadedOn.value = todayISO();
      error.value = null;
    } catch (e) {
      error.value = errorKey(e);
      if (!quiet) toast.error(t(errorKey(e)));
      if (apiErrorCode(e) === "hubstaff_auth") connected.value = false;
    } finally {
      loading.value = false;
    }
  }

  /** Load once on a page visit; reuse the data for 5 minutes (Hubstaff's API is rate limited). */
  async function ensure({ months = 1 } = {}) {
    if (connected.value === null) await loadStatus().catch(() => (connected.value = false));
    if (!connected.value) return;
    const fresh = days.value && Date.now() - loadedAt.value < 5 * 60_000 && loadedOn.value === todayISO() && loadedFrom.value !== "" && loadedFrom.value <= sinceMonths(months);
    if (!fresh) await load({ quiet: true, months });
  }

  return { connected, days, loading, error, errorKey, loadStatus, load, ensure };
}
