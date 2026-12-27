<template>
  <section
    class="enter-up rounded-card border border-border bg-surface p-5"
    :aria-label="t('work.title', { month: fmt.period(today) })"
  >
    <div>
      <h2 class="text-[13px] font-medium text-text-muted">
        {{ t("work.title", { month: fmt.period(today) }) }}
      </h2>
      <p class="mt-1 text-xs text-text-subtle">
        {{ t("work.rule", { daily: fmt.duration(WORK.dailyMinutes) }) }}
      </p>
    </div>

    <div class="mt-4 grid gap-3 sm:grid-cols-2">
      <div class="flex flex-col gap-1 text-xs font-medium">
        {{ t("work.target") }}
        <p class="numeric flex h-11 w-full items-center justify-between gap-2 rounded-control border border-border bg-surface-muted/60 px-3 text-sm font-semibold">
          {{ fmt.duration(target.minutes) }}
          <span class="text-[11px] font-normal text-text-subtle">{{ t("work.targetNote", { n: fmt.number(target.workingDays), daily: fmt.duration(WORK.dailyMinutes) }) }}</span>
        </p>
      </div>
      <fieldset class="flex flex-col gap-1 text-xs font-medium">
        <legend class="mb-1">{{ t("work.worked") }}</legend>
        <div class="grid grid-cols-2 gap-2">
          <label class="relative">
            <span class="sr-only">{{ t("overtime.form.hours") }}</span>
            <input v-model="hours" type="number" inputmode="numeric" min="0" max="999" step="1" placeholder="0" :class="[inputClass, 'pe-10']" />
            <span class="pointer-events-none absolute inset-y-0 end-3 flex items-center text-xs text-text-subtle">{{ t("work.hoursUnit") }}</span>
          </label>
          <label class="relative">
            <span class="sr-only">{{ t("overtime.form.minutes") }}</span>
            <input v-model="minutes" type="number" inputmode="numeric" min="0" max="59" step="1" placeholder="0" :class="[inputClass, 'pe-10']" />
            <span class="pointer-events-none absolute inset-y-0 end-3 flex items-center text-xs text-text-subtle">{{ t("work.minutesUnit") }}</span>
          </label>
        </div>
      </fieldset>
    </div>

    <p class="numeric mt-3 text-xs" :class="remaining > 0 ? 'text-text-subtle' : 'text-positive'">
      <template v-if="remaining > 0">{{ t("work.remaining", { time: fmt.duration(remaining) }) }}</template>
      <template v-else>{{ t("work.reached") }}</template>
    </p>

    <dl class="mt-4 grid gap-3 sm:grid-cols-2">
      <div class="rounded-control border border-border bg-surface-muted/60 px-3 py-2.5">
        <dt class="text-[11px] text-text-muted">{{ t("work.above") }}</dt>
        <dd class="numeric mt-1 text-lg font-bold" :class="aboveTarget > 0 ? 'text-positive' : ''">
          {{ fmt.duration(Math.round(shownAbove)) }}
        </dd>
      </div>
      <div class="rounded-control border border-border bg-surface-muted/60 px-3 py-2.5">
        <dt class="text-[11px] text-text-muted">{{ t("work.extra") }}</dt>
        <dd class="mt-1 flex items-end justify-between gap-3">
          <span class="numeric text-lg font-bold">{{ fmt.duration(Math.round(shownExtra)) }}</span>
          <span class="pb-0.5 text-[11px] text-text-subtle">{{ t("overtime.savedEntries", inPeriod.length, { named: { n: fmt.number(inPeriod.length) } }) }}</span>
        </dd>
      </div>
      <div class="rounded-control border border-primary/40 bg-primary-soft/40 px-3 py-2.5">
        <dt class="text-[11px] text-text-muted">{{ t("work.total") }}</dt>
        <dd class="numeric mt-1 text-lg font-bold" :class="total > 0 ? 'text-positive' : ''">
          {{ fmt.duration(Math.round(shownTotal)) }}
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
 * Work month (21st–20th). Target = its working days (Sun–Thu, no Fri/Sat) × 7h. Overtime is what you worked
 * above that target, plus the entries you register for extra time (for example work on a day off).
 */
const { t } = useI18n();

const store = useOvertimeStore();
const fmt = useFormat();
const worked = useWorkedHours();

const today = todayISO();
const period = workPeriod(today);
const target = monthlyTarget(today);

// total worked this month, typed as hours + minutes
const workedMin = computed({
  get: () => worked.get(period.start),
  set: (v: number) => worked.set(period.start, v),
});
const hours = computed({
  get: () => (workedMin.value ? String(Math.floor(workedMin.value / 60)) : ""),
  set: (v: string) => (workedMin.value = Math.max(0, Math.floor(Number(v) || 0)) * 60 + (workedMin.value % 60)),
});
const minutes = computed({
  get: () => (workedMin.value % 60 ? String(workedMin.value % 60) : ""),
  set: (v: string) =>
    (workedMin.value = Math.floor(workedMin.value / 60) * 60 + Math.min(59, Math.max(0, Math.floor(Number(v) || 0)))),
});

const inPeriod = computed(() => store.entries.filter((e) => inWorkPeriod(e.date, today)));
const extra = computed(() => inPeriod.value.reduce((s, e) => s + e.duration, 0));
const aboveTarget = computed(() => Math.max(0, workedMin.value - target.minutes));
const remaining = computed(() => Math.max(0, target.minutes - workedMin.value));
const total = computed(() => aboveTarget.value + extra.value);

/** Fridays and Saturdays in the current work month. */
const daysOff = daysOffBetween(period.start, period.end);

const shownAbove = useAnimatedNumber(aboveTarget);
const shownExtra = useAnimatedNumber(extra);
const shownTotal = useAnimatedNumber(total);
</script>
