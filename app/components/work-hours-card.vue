<template>
  <section
    class="enter-up rounded-card border border-border bg-surface p-5"
    :aria-label="$t('work.title', { month: fmt.period(today) })"
  >
    <div class="flex flex-wrap items-start justify-between gap-3">
      <div>
        <h2 class="text-[13px] font-medium text-text-muted">
          {{ $t("work.title", { month: fmt.period(today) }) }}
        </h2>
        <p class="mt-1 text-xs text-text-subtle">
          {{ $t("work.rule", { daily: fmt.duration(WORK.dailyMinutes) }) }}
        </p>
      </div>
      <div class="flex flex-col gap-1 text-xs font-medium">
        {{ $t("work.target") }}
        <p class="numeric flex h-11 w-36 items-center rounded-control border border-border bg-surface-muted/60 px-3 text-sm font-semibold">
          {{ fmt.duration(WORK.monthlyMinutes) }}
        </p>
      </div>
    </div>

    <dl class="mt-4 grid gap-3 sm:grid-cols-2">
      <div class="rounded-control border border-border bg-surface-muted/60 px-3 py-2.5">
        <dt class="text-[11px] text-text-muted">{{ $t("work.above") }}</dt>
        <dd class="numeric mt-1 text-lg font-bold" :class="above > 0 ? 'text-positive' : ''">
          {{ fmt.duration(Math.round(shownAbove)) }}
        </dd>
      </div>
      <div class="rounded-control border border-border bg-surface-muted/60 px-3 py-2.5">
        <dt class="text-[11px] text-text-muted">{{ $t("work.dayOff") }}</dt>
        <dd class="numeric mt-1 text-lg font-bold">
          {{ fmt.duration(dayOffMin) }}
        </dd>
      </div>
    </dl>
  </section>
</template>

<script lang="ts" setup>
/**
 * Work month (22nd–21st). The 154 h minimum is fixed, so every overtime entry in the period
 * is, by definition, time above the target.
 */
const store = useOvertimeStore();
const fmt = useFormat();

const today = todayISO();

const inPeriod = computed(() => store.entries.filter((e) => inWorkPeriod(e.date, today)));
const above = computed(() => inPeriod.value.reduce((s, e) => s + e.duration, 0));
const dayOffMin = computed(() =>
  inPeriod.value.filter((e) => isDayOff(e.date)).reduce((s, e) => s + e.duration, 0),
);
const shownAbove = useAnimatedNumber(above);
</script>
