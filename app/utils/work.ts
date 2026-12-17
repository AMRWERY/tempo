/** The owner's work rules. Change them here; everything else reads from this one place. */
export const WORK = {
  /** Sun–Thu, 7 hours a day */
  dailyMinutes: 7 * 60,
  /** 154 hours a month: every minute above it is overtime */
  monthlyMinutes: 154 * 60,
  /** JS weekdays that are days off (5 = Friday, 6 = Saturday): all work on them is overtime */
  daysOff: [5, 6],
  /** vacation entitlement per year, in days */
  annualLeaveDays: 21,
} as const;

/** Parse YYYY-MM-DD as a local date (no timezone shift). */
const parseISO = (iso: string) => {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y ?? 1970, (m ?? 1) - 1, d ?? 1);
};

export const isDayOff = (iso: string): boolean => !!iso && (WORK.daysOff as readonly number[]).includes(parseISO(iso).getDay());

/** Overtime for a month: every minute worked above the target. Days off are added separately. */
export const overtimeAboveTarget = (workedMinutes: number): number => Math.max(0, Math.round(workedMinutes) - WORK.monthlyMinutes);
