<template>
  <section
    class="enter-up rounded-card border border-border bg-surface p-5"
    :aria-label="t('work.title', { month: fmt.period(today) })"
  >
    <h2 class="text-[13px] font-medium text-text-muted">
      {{ t("work.title", { month: fmt.period(today) }) }}
    </h2>
    <p class="mt-1 text-xs text-text-subtle">
      {{ t("work.rule", { daily: fmt.duration(WORK.dailyMinutes) }) }}
    </p>

    <dl class="mt-4 grid gap-3 sm:grid-cols-2">
      <div class="rounded-control border border-primary/40 bg-primary-soft/40 px-3 py-2.5">
        <dt class="text-[11px] text-text-muted">{{ t("work.total") }}</dt>
        <dd class="mt-1 flex items-end justify-between gap-3">
          <span class="numeric text-lg font-bold" :class="total > 0 ? 'text-positive' : ''">{{ fmt.duration(Math.round(shownTotal)) }}</span>
          <span class="pb-0.5 text-[11px] text-text-subtle">{{ t("overtime.savedEntries", dayCount, { named: { n: fmt.number(dayCount) } }) }}</span>
        </dd>
      </div>
      <div class="rounded-control border border-border bg-surface-muted/60 px-3 py-2.5">
        <dt class="text-[11px] text-text-muted">{{ t("work.dayOff") }}</dt>
        <dd class="numeric mt-1 text-lg font-bold">
          {{ t("units.days", daysOff, { named: { n: fmt.number(daysOff) } }) }}
        </dd>
      </div>
    </dl>
  </section>
</template>

<script lang="ts" setup>
/**
 * Work month (21st–20th). Every entry stores only the time above the 7-hour day (all of it on a day off),
 * so the total is simply the sum of the month's entries.
 */
const { t } = useI18n();

const store = useOvertimeStore();
const fmt = useFormat();

const today = todayISO();
const period = workPeriod(today);

const inPeriod = computed(() => store.entries.filter((e) => inWorkPeriod(e.date, today)));
const hubstaff = useHubstaff();
// Hubstaff days count too, unless the same date was entered by hand (never counted twice)
const hubstaffDays = computed(() => {
  const manual = new Set(inPeriod.value.map((e) => e.date));
  return (hubstaff.days.value ?? []).filter((d) => d.overtime > 0 && !manual.has(d.date) && inWorkPeriod(d.date, today));
});
const total = computed(() => inPeriod.value.reduce((s, e) => s + e.duration, 0) + hubstaffDays.value.reduce((s, d) => s + d.overtime, 0));
const dayCount = computed(() => inPeriod.value.length + hubstaffDays.value.length);

/** Fridays and Saturdays in the current work month. */
const daysOff = daysOffBetween(period.start, period.end);

const shownTotal = useAnimatedNumber(total);
</script>
