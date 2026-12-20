export interface MonthStat {
  start: string;
  end: string;
  /** minutes of overtime registered in the period */
  overtime: number;
  entries: number;
  /** average minutes per entry */
  average: number;
  /** vacation days taken in the period, net of corrections */
  vacationDays: number;
  current: boolean;
}

/** Per work month (22nd–21st) figures for the last `count` months, oldest first, current month last. */
export function useMonthlyStats(count: MaybeRefOrGetter<number>) {
  const overtime = useOvertimeStore();
  const ledger = useLedgerStore();
  const today = todayISO();

  return computed<MonthStat[]>(() => {
    const periods = [workPeriod(today)];
    for (let i = 1; i < toValue(count); i++) periods.unshift(previousWorkPeriod(periods[0]!.start));

    const byId = new Map(ledger.transactions.map((x) => [x.id, x]));
    const leaveUsed = ledger.transactions.filter(
      (x) =>
        x.unit === "days" &&
        (x.type === "leave_used" || (x.type === "reversal" && byId.get(x.reversalOf ?? "")?.type === "leave_used")),
    );

    return periods.map((p, i) => {
      const inPeriod = overtime.entries.filter((e) => e.date >= p.start && e.date <= p.end);
      const total = inPeriod.reduce((s, e) => s + e.duration, 0);
      const days = leaveUsed.filter((x) => x.date >= p.start && x.date <= p.end).reduce((s, x) => s + x.amount, 0);
      return {
        ...p,
        overtime: total,
        entries: inPeriod.length,
        average: inPeriod.length ? Math.round(total / inPeriod.length) : 0,
        vacationDays: Math.max(0, -days),
        current: i === periods.length - 1,
      };
    });
  });
}
