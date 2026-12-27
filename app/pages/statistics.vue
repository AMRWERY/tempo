<script lang="ts" setup>
const { t } = useI18n();
const fmt = useFormat();
const overtime = useOvertimeStore();
const ledger = useLedgerStore();

usePageSeo({ title: () => t("nav.statistics"), description: () => t("statistics.subtitle"), index: false });

// How many work months to compare. Kept in useState so a language switch does not reset it.
const monthCount = useState<number>("stats-months", () => 6);
const countOptions = [3, 6, 12];
const stats = useMonthlyStats(monthCount);

// Days tracked in Hubstaff count as overtime too: load as many months as are being compared.
const hubstaff = useHubstaff();
onMounted(() => watch(monthCount, (n) => hubstaff.ensure({ months: n }), { immediate: true }));

const current = computed(() => stats.value[stats.value.length - 1]);
const previous = computed(() => stats.value[stats.value.length - 2]);
const hasData = computed(() => stats.value.some((m) => m.overtime > 0 || m.vacationDays > 0));
const loaded = computed(() => overtime.loaded && ledger.loaded);

const maxOvertime = computed(() => Math.max(1, ...stats.value.map((m) => m.overtime)));
const barHeight = (minutes: number) => `${Math.max(minutes > 0 ? 4 : 0, Math.round((minutes / maxOvertime.value) * 100))}%`;

/** "12% more than last month", or a short note when there is nothing to compare. */
const change = (now: number, before: number | undefined) => {
  if (before === undefined) return { text: t("statistics.noPrevious"), tone: "text-text-subtle", icon: "lucide:minus" };
  if (now === before) return { text: t("statistics.same"), tone: "text-text-subtle", icon: "lucide:minus" };
  if (before === 0) return { text: t("statistics.newData"), tone: "text-info", icon: "lucide:sparkles" };
  const p = Math.round((Math.abs(now - before) / before) * 100);
  return now > before
    ? { text: t("statistics.up", { p: fmt.number(p) }), tone: "text-positive", icon: "lucide:trending-up" }
    : { text: t("statistics.down", { p: fmt.number(p) }), tone: "text-danger", icon: "lucide:trending-down" };
};

const cards = computed(() => {
  const c = current.value;
  const p = previous.value;
  if (!c) return [];
  return [
    { key: "overtime", value: fmt.duration(c.overtime), delta: change(c.overtime, p?.overtime) },
    { key: "vacation", value: t("statistics.days", c.vacationDays === 0 ? 0 : c.vacationDays === 1 ? 1 : 2, { named: { n: fmt.number(c.vacationDays) } }), delta: change(c.vacationDays, p?.vacationDays) },
    { key: "entries", value: fmt.number(c.entries), delta: change(c.entries, p?.entries) },
    { key: "average", value: fmt.duration(c.average), delta: change(c.average, p?.average) },
  ];
});

const chartLabel = computed(() =>
  `${t("statistics.chartLabel")}: ` + stats.value.map((m) => `${fmt.monthShort(m.end)} ${fmt.duration(m.overtime)}`).join(", "),
);
</script>

<template>
  <div class="flex flex-col gap-6">
    <div class="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
      <div>
        <h1 class="text-2xl font-bold leading-tight sm:text-[28px]">{{ t("statistics.title") }}</h1>
        <p class="mt-1 text-sm text-text-muted">{{ t("statistics.subtitle") }}</p>
      </div>
      <div role="group" :aria-label="t('statistics.range')" class="grid grid-cols-3 rounded-control border border-border bg-surface-muted p-0.5 sm:w-fit">
        <button
          v-for="n in countOptions"
          :key="n"
          type="button"
          :aria-pressed="monthCount === n"
          class="rounded-[9px] px-4 py-2.5 text-sm font-medium transition-colors duration-(--motion-fast) focus-visible:outline-2 focus-visible:outline-focus"
          :class="monthCount === n ? 'bg-surface text-text shadow-sm' : 'text-text-muted hover:text-text'"
          @click="monthCount = n"
        >
          {{ t("statistics.months", { n: fmt.number(n) }) }}
        </button>
      </div>
    </div>

    <div v-if="!loaded" class="flex flex-col gap-4" aria-busy="true">
      <div class="grid grid-cols-2 gap-4"><div v-for="n in 4" :key="n" class="h-28 animate-pulse rounded-card bg-surface-muted" /></div>
      <div class="h-64 animate-pulse rounded-card bg-surface-muted" />
    </div>

    <VEmptyState v-else-if="!hasData" icon="lucide:chart-column" :title="t('statistics.empty')" :body="t('statistics.emptyBody')" />

    <template v-else>
      <!-- this work month vs the previous one -->
      <section :aria-label="t('statistics.thisMonth')">
        <h2 class="text-[13px] font-medium text-text-muted">
          {{ t("statistics.thisMonth") }} · <span class="numeric">{{ fmt.period(current!.start) }}</span>
        </h2>
        <div class="mt-3 grid grid-cols-2 gap-3 xl:grid-cols-4">
          <div v-for="c in cards" :key="c.key" class="enter-up rounded-card border border-border bg-surface p-4">
            <p class="text-xs text-text-muted">{{ t(`statistics.${c.key}`) }}</p>
            <p class="numeric mt-2 text-2xl font-bold">{{ c.value }}</p>
            <p class="mt-2 flex items-start gap-1.5 text-xs" :class="c.delta.tone">
              <Icon :name="c.delta.icon" class="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />{{ c.delta.text }}
            </p>
          </div>
        </div>
      </section>

      <!-- overtime per month -->
      <section class="rounded-card border border-border bg-surface p-4 sm:p-5" :aria-label="t('statistics.chartTitle')">
        <h2 class="text-base font-semibold">{{ t("statistics.chartTitle") }}</h2>
        <div class="mt-4 overflow-x-auto">
          <div role="img" :aria-label="chartLabel" class="flex h-56 min-w-fit items-end gap-2 sm:gap-3">
            <div v-for="m in stats" :key="m.start" class="flex h-full min-w-12 flex-1 flex-col items-center justify-end gap-2">
              <span class="numeric text-[11px] font-semibold" :class="m.current ? 'text-text' : 'text-text-muted'">{{ fmt.duration(m.overtime) }}</span>
              <div class="flex min-h-0 w-full flex-1 items-end">
                <div
                  class="w-full rounded-t-lg transition-[height] duration-(--motion-smooth) ease-(--ease-standard)"
                  :class="m.current ? 'bg-primary' : 'bg-primary/40'"
                  :style="{ height: barHeight(m.overtime) }"
                />
              </div>
              <span class="numeric text-[11px] text-text-subtle" :class="{ 'font-semibold text-text': m.current }">{{ fmt.monthShort(m.end) }}</span>
            </div>
          </div>
        </div>
      </section>

      <!-- the same numbers as text -->
      <section class="rounded-card border border-border bg-surface" :aria-label="t('statistics.tableTitle')">
        <h2 class="px-4 pt-4 text-base font-semibold sm:px-5 sm:pt-5">{{ t("statistics.tableTitle") }}</h2>
        <div class="mt-3 overflow-x-auto">
          <table class="w-full text-sm">
            <thead>
              <tr class="bg-surface-muted/60 text-[13px] text-text-muted">
                <th scope="col" class="px-4 py-3 text-start font-medium sm:px-5">{{ t("statistics.month") }}</th>
                <th scope="col" class="px-3 py-3 text-end font-medium">{{ t("statistics.overtime") }}</th>
                <th scope="col" class="px-3 py-3 text-end font-medium">{{ t("statistics.entries") }}</th>
                <th scope="col" class="px-3 py-3 text-end font-medium">{{ t("statistics.average") }}</th>
                <th scope="col" class="px-4 py-3 text-end font-medium sm:px-5">{{ t("statistics.vacation") }}</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-border">
              <tr v-for="m in [...stats].reverse()" :key="m.start" :class="{ 'bg-primary-soft/40': m.current }">
                <th scope="row" class="numeric whitespace-nowrap px-4 py-3 text-start font-semibold sm:px-5">{{ fmt.period(m.start) }}</th>
                <td class="numeric whitespace-nowrap px-3 py-3 text-end font-semibold">{{ fmt.duration(m.overtime) }}</td>
                <td class="numeric px-3 py-3 text-end text-text-muted">{{ fmt.number(m.entries) }}</td>
                <td class="numeric whitespace-nowrap px-3 py-3 text-end text-text-muted">{{ fmt.duration(m.average) }}</td>
                <td class="numeric whitespace-nowrap px-4 py-3 text-end text-text-muted sm:px-5">{{ fmt.number(m.vacationDays) }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </template>
  </div>
</template>
