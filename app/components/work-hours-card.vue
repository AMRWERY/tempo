<template>
  <section
    class="enter-up rounded-card border border-border bg-surface p-5"
    :aria-label="$t('work.title')"
  >
    <div class="flex flex-wrap items-start justify-between gap-3">
      <div>
        <h2 class="text-[13px] font-medium text-text-muted">
          {{ $t("work.title", { month: fmt.period(todayISO()) }) }}
        </h2>
        <p class="mt-1 text-xs text-text-subtle">
          {{
            $t("work.rule", {
              daily: fmt.duration(WORK.dailyMinutes),
              target: fmt.duration(WORK.monthlyMinutes),
            })
          }}
        </p>
      </div>
      <label
        class="flex flex-col gap-1 text-xs font-medium"
        :for="`${id}-worked`"
      >
        {{ $t("work.worked") }}
        <span class="relative">
          <input
            :id="`${id}-worked`"
            v-model="hours"
            type="number"
            inputmode="decimal"
            min="0"
            step="0.25"
            placeholder="0"
            :class="[inputClass, 'w-36 pe-10']"
          />
          <span
            class="pointer-events-none absolute inset-y-0 end-3 flex items-center text-xs text-text-subtle"
            >{{ $t("work.hoursUnit") }}</span
          >
        </span>
      </label>
    </div>

    <div
      class="mt-4 h-2 overflow-hidden rounded-full bg-surface-muted"
      role="progressbar"
      :aria-valuenow="pct"
      aria-valuemin="0"
      aria-valuemax="100"
      :aria-label="$t('work.progress')"
    >
      <div
        class="h-full rounded-full bg-primary transition-[width] duration-(--motion-smooth) ease-(--ease-standard)"
        :class="{ '!bg-positive': above > 0 }"
        :style="{ width: `${pct}%` }"
      />
    </div>
    <p class="numeric mt-1.5 text-xs text-text-subtle">
      {{ fmt.number(Math.round(shownPct)) }}% ·
      {{ $t("work.remaining", { time: fmt.duration(remaining) }) }}
    </p>

    <dl class="mt-4 grid gap-3 sm:grid-cols-3">
      <div
        class="rounded-control border border-border bg-surface-muted/60 px-3 py-2.5"
      >
        <dt class="text-[11px] text-text-muted">{{ $t("work.above") }}</dt>
        <dd
          class="numeric mt-1 text-lg font-bold"
          :class="above > 0 ? 'text-positive' : ''"
        >
          {{ fmt.duration(Math.round(shownAbove)) }}
        </dd>
      </div>
      <div
        class="rounded-control border border-border bg-surface-muted/60 px-3 py-2.5"
      >
        <dt class="text-[11px] text-text-muted">{{ $t("work.dayOff") }}</dt>
        <dd class="numeric mt-1 text-lg font-bold">
          {{ fmt.duration(dayOffMin) }}
        </dd>
      </div>
      <div
        class="rounded-control border border-border bg-surface-muted/60 px-3 py-2.5"
      >
        <dt class="text-[11px] text-text-muted">
          {{ $t("work.unregistered") }}
        </dt>
        <dd class="numeric mt-1 text-lg font-bold">
          {{ fmt.duration(toRegister) }}
        </dd>
      </div>
    </dl>

    <div
      v-if="toRegister > 0"
      class="enter-up mt-4 flex flex-wrap items-center justify-between gap-3"
    >
      <p class="text-xs text-text-muted">{{ $t("work.hint") }}</p>
      <VButton
        variant="primary"
        :to="`${localePath('overtime-new')}?minutes=${toRegister}`"
      >
        <Icon name="lucide:plus" aria-hidden="true" />{{
          $t("work.register", { time: fmt.duration(toRegister) })
        }}
      </VButton>
    </div>
  </section>
</template>

<script lang="ts" setup>
/** Monthly work-hours helper: 154 h target; whatever is worked above it is overtime. */
const store = useOvertimeStore();
const fmt = useFormat();
const localePath = useLocalePath();
const id = useId();

const today = todayISO();
// the work month starts on the 22nd, so key the saved hours by its start date
const month = workPeriod(today).start;
// kept per work month on this device; the ledger itself only ever receives registered overtime
const workedMin = useLocalStorage<number>(`tempo-worked-${month}`, 0);
const hours = computed({
  get: () =>
    workedMin.value
      ? String(Math.round((workedMin.value / 60) * 100) / 100)
      : "",
  set: (v: string) => {
    const n = Number(v);
    workedMin.value =
      v !== "" && Number.isFinite(n) && n >= 0 ? Math.round(n * 60) : 0;
  },
});

const inMonth = computed(() =>
  store.entries.filter((e) => inWorkPeriod(e.date, today)),
);
const dayOffMin = computed(() =>
  inMonth.value
    .filter((e) => isDayOff(e.date))
    .reduce((s, e) => s + e.duration, 0),
);
const registeredAbove = computed(() =>
  inMonth.value
    .filter((e) => !isDayOff(e.date))
    .reduce((s, e) => s + e.duration, 0),
);

const above = computed(() => overtimeAboveTarget(workedMin.value));
const toRegister = computed(() =>
  Math.max(0, above.value - registeredAbove.value),
);
const remaining = computed(() =>
  Math.max(0, WORK.monthlyMinutes - workedMin.value),
);
const pct = computed(() =>
  Math.min(100, Math.round((workedMin.value / WORK.monthlyMinutes) * 100)),
);
const shownAbove = useAnimatedNumber(above);
const shownPct = useAnimatedNumber(pct);
</script>