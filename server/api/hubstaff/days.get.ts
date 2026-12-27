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

/** Minutes tracked in Hubstaff per day, for the signed-in user, between two dates (max 31 days). */
export default defineEventHandler(async (event) => {
  const q = querySchema.safeParse(getQuery(event));
  if (!q.success) throw createError({ statusCode: 400, statusMessage: "Invalid request", data: { code: "invalid" } });
  const { start, end } = q.data;
  const span = (Date.parse(end) - Date.parse(start)) / 86_400_000;
  if (!(span >= 0 && span <= 30)) throw createError({ statusCode: 400, statusMessage: "Invalid range", data: { code: "invalid" } });

  const token = await hubstaffAccessToken(event);
  const me = await hubstaffGet<{ user: { id: number } }>(token, "/users/me");
  const orgs = await hubstaffGet<{ organizations: { id: number }[] }>(token, "/organizations");

  const seconds = new Map<string, number>();
  for (const org of orgs.organizations ?? []) {
    let next: number | null | undefined;
    // follow pages if Hubstaff reports a next one (a month of daily rows normally fits in one page)
    for (let guard = 0; guard < 20; guard++) {
      const page: Page<"daily_activities", DailyActivity> & { daily_activities?: DailyActivity[] } = await hubstaffGet(
        token,
        `/organizations/${org.id}/activities/daily`,
        { "date[start]": start, "date[stop]": end, "user_ids[]": [String(me.user.id)], page_limit: 500, ...(next ? { page_start_id: next } : {}) },
      );
      for (const row of page.daily_activities ?? []) {
        if (row.user_id !== me.user.id) continue;
        seconds.set(row.date, (seconds.get(row.date) ?? 0) + (row.tracked ?? 0));
      }
      next = page.pagination?.next_page_start_id;
      if (!next) break;
    }
  }

  const days = [...seconds.entries()]
    .map(([date, s]) => ({ date, minutes: Math.round(s / 60) }))
    .filter((d) => d.minutes > 0)
    .sort((a, b) => a.date.localeCompare(b.date));
  return { days };
});
