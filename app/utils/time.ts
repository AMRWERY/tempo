import type { RangeInput } from "#shared/types";

/** Overtime maths. All durations are stored as integer minutes. */

export const toMinutes = (hhmm: string): number => {
  const [h, m] = hhmm.split(":").map(Number);
  return (h ?? 0) * 60 + (m ?? 0);
};

/** Worked minutes for a start/end range minus the break. Can be <= 0 when invalid. */
export const rangeMinutes = ({ start, end, overnight, breakMin }: RangeInput): number => {
  let elapsed = toMinutes(end) - toMinutes(start);
  if (overnight) elapsed += 24 * 60;
  return elapsed - (breakMin || 0);
};

export const todayISO = (): string => {
  const d = new Date();
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
};
