import { z } from "zod";

const iso = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
const querySchema = z.object({ start: iso, end: iso });

interface DailyActivity {
  user_id: number;
  date: string;
  /** total time worked, in seconds */
  tracked: number;
}
interface Page<K extends string, T> {
  pagination?: { next_page_start_id?: number | null };
  [key: string]: unknown;
}

/** Minutes tracked in Hubstaff per day, for the signed-in user, between two dates (up to ~13 months, fetched in 31-day windows). */
export default defineEventHandler(async (event) => {
  const q = querySchema.safeParse(getQuery(event));
  if (!q.success) throw createError({ statusCode: 400, statusMessage: "Invalid request", data: { code: "invalid" } });
  const { start, end } = q.data;
  const span = (Date.parse(end) - Date.parse(start)) / 86_400_000;
  if (!(span >= 0 && span <= 400)) throw createError({ statusCode: 400, statusMessage: "Invalid range", data: { code: "invalid" } });

  const token = await hubstaffAccessToken(event);
  const me = await hubstaffGet<{ user: { id: number } }>(token, "/users/me");
  const orgs = await hubstaffGet<{ organizations: { id: number }[] }>(token, "/organizations");

  const seconds = new Map<string, number>();
  // Hubstaff accepts at most 31 days per request, so walk the range in windows
  const windows: { from: string; to: string }[] = [];
  for (let d = new Date(start + "T00:00:00Z"); d <= new Date(end + "T00:00:00Z"); d.setUTCDate(d.getUTCDate() + 31)) {
    const last = new Date(d);
    last.setUTCDate(last.getUTCDate() + 30);
    const stopAt = last > new Date(end + "T00:00:00Z") ? new Date(end + "T00:00:00Z") : last;
    windows.push({ from: d.toISOString().slice(0, 10), to: stopAt.toISOString().slice(0, 10) });
  }

  for (const org of orgs.organizations ?? []) {
    for (const w of windows) {
      let next: number | null | undefined;
      // follow pages if Hubstaff reports a next one (a month of daily rows normally fits in one page)
      for (let guard = 0; guard < 20; guard++) {
        const page: Page<"daily_activities", DailyActivity> & { daily_activities?: DailyActivity[] } = await hubstaffGet(
          token,
          `/organizations/${org.id}/activities/daily`,
          { "date[start]": w.from, "date[stop]": w.to, "user_ids[]": [String(me.user.id)], page_limit: 500, ...(next ? { page_start_id: next } : {}) },
        );
        for (const row of page.daily_activities ?? []) {
          if (row.user_id !== me.user.id) continue;
          seconds.set(row.date, (seconds.get(row.date) ?? 0) + (row.tracked ?? 0));
        }
        next = page.pagination?.next_page_start_id;
        if (!next) break;
      }
    }
  }

  const days = [...seconds.entries()]
    .map(([date, s]) => ({ date, minutes: Math.round(s / 60) }))
    .filter((d) => d.minutes > 0)
    .sort((a, b) => a.date.localeCompare(b.date));
  return { days };
});
