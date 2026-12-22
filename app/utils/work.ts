/** The owner's work rules. Change them here; everything else reads from this one place. */
export const WORK = {
  /** Sun–Thu, 7 hours a day */
  dailyMinutes: 7 * 60,
  /** 154 hours a month: every minute above it is overtime */
  monthlyMinutes: 154 * 60,
  /** JS weekdays that are days off (5 = Friday, 6 = Saturday): all work on them is overtime */
  daysOff: [5, 6],
  /** a work "month" runs from the 22nd to the 21st of the next month (e.g. 22 Nov – 21 Dec) */
  periodStartDay: 22,
  /** vacation entitlement per work year, in days */
  annualLeaveDays: 21,
  /** the work year starts on 13 July and the vacation balance resets then (month is 1-based) */
  yearStart: { month: 7, day: 13 },
} as const;

/** Parse YYYY-MM-DD as a local date (no timezone shift). */
const parseISO = (iso: string) => {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y ?? 1970, (m ?? 1) - 1, d ?? 1);
};

export const isDayOff = (iso: string): boolean => !!iso && (WORK.daysOff as readonly number[]).includes(parseISO(iso).getDay());

const toISO = (d: Date) => {
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
};

/** The work month that contains `iso`: from the 22nd to the 21st of the next month (inclusive, YYYY-MM-DD). */
export const workPeriod = (iso: string): { start: string; end: string } => {
  const d = parseISO(iso);
  const startMonth = d.getDate() >= WORK.periodStartDay ? d.getMonth() : d.getMonth() - 1;
  const start = new Date(d.getFullYear(), startMonth, WORK.periodStartDay);
  const end = new Date(d.getFullYear(), startMonth + 1, WORK.periodStartDay - 1);
  return { start: toISO(start), end: toISO(end) };
};

/** True when `iso` falls inside the work month that contains `reference`. */
export const inWorkPeriod = (iso: string, reference: string): boolean => {
  const { start, end } = workPeriod(reference);
  return iso >= start && iso <= end;
};

/** Working days from `start` to `end`, both included, skipping the days off (Fri/Sat). 0 when the range is invalid. */
export const workingDays = (start: string, end: string): number => {
  if (!start || !end || end < start) return 0;
  let n = 0;
  for (let d = parseISO(start); toISO(d) <= end; d.setDate(d.getDate() + 1)) {
    if (!(WORK.daysOff as readonly number[]).includes(d.getDay())) n++;
  }
  return n;
};

/** The work year that contains `iso`: 13 July to 12 July of the next year (inclusive, YYYY-MM-DD). */
export const workYear = (iso: string): { start: string; end: string } => {
  const d = parseISO(iso);
  const { month, day } = WORK.yearStart;
  const startYear = d >= new Date(d.getFullYear(), month - 1, day) ? d.getFullYear() : d.getFullYear() - 1;
  return {
    start: toISO(new Date(startYear, month - 1, day)),
    end: toISO(new Date(startYear + 1, month - 1, day - 1)),
  };
};

/** Days off (Fri/Sat) from `start` to `end`, both included. */
export const daysOffBetween = (start: string, end: string): number => {
  let n = 0;
  for (let d = parseISO(start); toISO(d) <= end; d.setDate(d.getDate() + 1)) {
    if ((WORK.daysOff as readonly number[]).includes(d.getDay())) n++;
  }
  return n;
};

/** The work month right before the one that starts on `start`. */
export const previousWorkPeriod = (start: string): { start: string; end: string } => {
  const d = parseISO(start);
  d.setDate(d.getDate() - 1);
  return workPeriod(toISO(d));
};

const pad2 = (n: number) => String(n).padStart(2, "0");


/** Overtime is the time above the regular 7-hour day; on a day off (Fri/Sat) all of it counts. */
export const overtimeFromWorked = (workedMinutes: number, iso: string): number =>
  isDayOff(iso) ? workedMinutes : workedMinutes - WORK.dailyMinutes;

/** The hours worked that produce `overtimeMinutes` of overtime on that date (inverse of overtimeFromWorked). */
export const workedFromOvertime = (overtimeMinutes: number, iso: string): number =>
  isDayOff(iso) ? overtimeMinutes : overtimeMinutes + WORK.dailyMinutes;
