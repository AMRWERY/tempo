<script lang="ts" setup>
import type { Transaction, TransactionFilters } from "~/types";

const { t } = useI18n();
const fmt = useFormat();
const ledger = useLedgerStore();
const view = useTransactionView();
usePageSeo({ title: () => t("nav.transactions"), description: () => t("transactions.subtitle"), index: false });

// Filters live in useState so a language switch does not reset them.
const filters = useState<TransactionFilters>("tx-filters", () => ({ search: "", range: "all" }));
const isFiltered = computed(() => filters.value.search !== "" || filters.value.range !== "all");

type Tab = "overtime" | "leave";
const tab = useState<Tab>("tx-tab", () => "overtime");
const tabs = computed(() => [
  { value: "overtime" as const, label: t("transactions.tabs.overtime"), count: all.value.filter((x) => x.balanceKey === "overtime").length },
  { value: "leave" as const, label: t("transactions.tabs.leave"), count: all.value.filter((x) => x.balanceKey !== "overtime").length },
]);
const reset = () => (filters.value = { search: "", range: "all" });

const all = computed(() =>
  [...ledger.transactions].sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt)),
);

const countShown = useAnimatedNumber(() => all.value.length);

const cutoff = (range: string) => {
  const d = new Date();
  if (range === "days7") d.setDate(d.getDate() - 7);
  else if (range === "days30") d.setDate(d.getDate() - 30);
  else if (range === "month") return workPeriod(todayISO()).start;
  else if (range === "year") return workYear(todayISO()).start;
  else return "";
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
};

const rows = computed(() => {
  const q = filters.value.search.trim().toLowerCase();
  const from = cutoff(filters.value.range);
  return all.value.filter((tx) => {
    if (from && tx.date < from) return false;
    if ((tx.balanceKey === "overtime") !== (tab.value === "overtime")) return false;
    if (q && !`${view.description(tx)} ${tx.note ?? ""} ${view.category(tx)}`.toLowerCase().includes(q)) return false;
    return true;
  });
});

const PER_PAGE = 10;
const page = ref(1);
const pagedRows = computed(() => rows.value.slice((page.value - 1) * PER_PAGE, page.value * PER_PAGE));
// a new search or filter starts again from the first page
watch([filters, tab], () => (page.value = 1), { deep: true });

const rangeOptions = ["all", "days7", "days30", "month", "year"].map((v) => ({ value: v, label: t(`transactions.dates.${v}`) }));

// One summary per work month (22nd–21st) that has already ended, newest first. Nothing is deleted:
// the individual transactions stay in the list below.
const endedMonths = computed(() => {
  const current = workPeriod(todayISO()).start;
  const byStart = new Map<string, { start: string; count: number; net: number }>();
  for (const tx of all.value) {
    if (tx.balanceKey !== "overtime") continue;
    const start = workPeriod(tx.date).start;
    if (start >= current) continue;
    const g = byStart.get(start) ?? { start, count: 0, net: 0 };
    g.count++;
    g.net += tx.amount;
    byStart.set(start, g);
  }
  return [...byStart.values()].sort((a, b) => b.start.localeCompare(a.start));
});

const selected = ref<Transaction | null>(null);
const detailsOpen = ref(false); // `selected` stays set while the drawer animates out
const openDetails = (tx: Transaction) => {
  selected.value = tx;
  detailsOpen.value = true;
};
</script>

<template>
  <div class="flex flex-col gap-6">
    <div class="flex items-start justify-between gap-4">
      <div>
        <h1 class="text-[28px] font-bold leading-tight">{{ $t("nav.transactions") }}</h1>
        <p class="mt-1 text-sm text-text-muted">{{ $t("transactions.subtitle") }}</p>
      </div>
      <p v-if="ledger.loaded" class="numeric shrink-0 pt-2 text-xs font-medium text-info">
        {{ $t("transactions.movements", all.length, { named: { n: fmt.number(Math.round(countShown)) } }) }}
      </p>
    </div>

    <!-- overtime / vacations -->
    <div role="tablist" :aria-label="$t('transactions.tabsLabel')" class="grid grid-cols-2 rounded-control border border-border bg-surface-muted p-0.5 sm:inline-grid sm:w-fit">
      <button
        v-for="x in tabs"
        :id="`tx-tab-${x.value}`"
        :key="x.value"
        type="button"
        role="tab"
        :aria-selected="tab === x.value"
        aria-controls="tx-panel"
        class="flex items-center justify-center gap-2 rounded-[9px] px-5 py-2.5 text-sm font-medium transition-colors duration-(--motion-fast) focus-visible:outline-2 focus-visible:outline-focus"
        :class="tab === x.value ? 'bg-surface text-text shadow-sm' : 'text-text-muted hover:text-text'"
        @click="tab = x.value"
      >
        {{ x.label }}
        <span class="numeric rounded-full bg-surface-muted px-2 py-0.5 text-[11px] font-semibold">{{ fmt.number(x.count) }}</span>
      </button>
    </div>

    <!-- compact filters -->
    <section class="rounded-card border border-border bg-surface p-4" :aria-label="$t('transactions.filters')">
      <div class="grid grid-cols-2 gap-3 md:grid-cols-[1.6fr_1fr_auto] md:items-end">
        <div class="col-span-2 flex flex-col gap-1.5 md:col-span-1">
          <label for="tx-search" class="text-[13px] font-medium text-info">{{ $t("transactions.search") }}</label>
          <div class="relative">
            <Icon name="lucide:search" class="pointer-events-none absolute inset-y-0 start-3 my-auto size-4 text-text-subtle" aria-hidden="true" />
            <input
              id="tx-search"
              v-model="filters.search"
              type="search"
              :placeholder="$t('transactions.searchPlaceholder')"
              class="h-12 w-full rounded-control border border-border bg-surface-muted ps-9 pe-3 text-base md:h-11 md:text-sm placeholder:text-text-subtle focus-visible:border-focus"
            />
          </div>
        </div>
        <VSelect v-model="filters.range" :label="$t('transactions.dateRange')" :options="rangeOptions" />
        <VButton variant="ghost" class="max-md:col-span-2" :disabled="!isFiltered" @click="reset">{{ $t("transactions.reset") }}</VButton>
      </div>
    </section>

    <!-- loading -->
    <div v-if="!ledger.loaded" class="flex flex-col gap-2" aria-busy="true">
      <div v-for="n in 5" :key="n" class="h-14 animate-pulse rounded-control bg-surface-muted" />
    </div>

    <!-- load error -->
    <VEmptyState v-else-if="ledger.loadError" tone="danger" icon="lucide:triangle-alert" :title="$t('transactions.error.title')" :body="$t('transactions.error.body')" />

    <!-- first use -->
    <VEmptyState v-else-if="!all.length" icon="lucide:arrow-left-right" :title="$t('transactions.empty.title')" :body="$t('transactions.empty.body')" />

    <!-- filtered to nothing -->
    <VEmptyState v-else-if="!rows.length" icon="lucide:search-x" :title="$t('transactions.noResults.title')" :body="$t('transactions.noResults.body')" />

    <template v-else>
      <!-- ended work months (overtime) -->
      <section v-if="tab === 'overtime' && endedMonths.length" class="rounded-card border border-border bg-surface p-4" :aria-label="$t('transactions.ended.title')">
        <h2 class="text-[13px] font-medium text-text-muted">{{ $t("transactions.ended.title") }}</h2>
        <ul class="mt-3 flex flex-col divide-y divide-border">
          <li v-for="m in endedMonths" :key="m.start" class="flex items-center justify-between gap-3 py-2.5 first:pt-0 last:pb-0">
            <div>
              <p class="numeric text-sm font-semibold">{{ fmt.period(m.start) }}</p>
              <p class="mt-0.5 text-xs text-text-subtle">{{ $t("transactions.ended.count", m.count, { named: { n: fmt.number(m.count) } }) }}</p>
            </div>
            <p class="numeric text-lg font-bold" :class="m.net > 0 ? 'text-positive' : m.net < 0 ? 'text-danger' : ''">{{ fmt.signedDuration(m.net) }}</p>
          </li>
        </ul>
      </section>

      <!-- desktop table -->
      <div id="tx-panel" role="tabpanel" :aria-labelledby="`tx-tab-${tab}`" class="hidden overflow-hidden rounded-card border border-border bg-surface md:block">
        <table class="w-full text-sm">
          <thead>
            <tr class="bg-surface-muted/60 text-[13px] text-text-muted">
              <th scope="col" class="px-5 py-3 text-start font-medium">{{ $t("transactions.cols.date") }}</th>
              <th scope="col" class="px-3 py-3 text-start font-medium">{{ $t("transactions.cols.type") }}</th>
              <th scope="col" class="px-3 py-3 text-start font-medium">{{ $t("transactions.cols.description") }}</th>
              <th scope="col" class="px-3 py-3 text-start font-medium">{{ $t("transactions.cols.balanceType") }}</th>
              <th scope="col" class="px-3 py-3 text-end font-medium">{{ $t("transactions.cols.amount") }}</th>
              <th scope="col" class="px-5 py-3 text-end font-medium">{{ $t("transactions.cols.balanceAfter") }}</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-border">
            <tr
              v-for="tx in pagedRows"
              :key="tx.id"
              class="cursor-pointer transition-colors duration-(--motion-fast) hover:bg-surface-muted/50 focus-within:bg-surface-muted/50"
              @click="openDetails(tx)"
            >
              <td class="numeric whitespace-nowrap px-5 py-3.5 font-semibold">{{ fmt.date(tx.date) }}</td>
              <td class="px-3 py-3.5">
                <span class="inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold" :class="view.styles[tx.type].badge">
                  <Icon :name="view.styles[tx.type].icon" class="size-3" aria-hidden="true" />{{ $t(`transactions.types.${tx.type}`) }}
                </span>
              </td>
              <td class="max-w-72 px-3 py-3.5 font-medium">
                <button type="button" class="text-start hover:underline" @click.stop="openDetails(tx)">{{ view.description(tx) }}</button>
              </td>
              <td class="px-3 py-3.5 text-text-muted">{{ view.category(tx) }}</td>
              <td class="numeric whitespace-nowrap px-3 py-3.5 text-end font-semibold" :class="view.styles[tx.type].amount">{{ view.amount(tx) }}</td>
              <td class="numeric whitespace-nowrap px-5 py-3.5 text-end text-text-muted">{{ view.balance(tx.balanceAfter, tx) }}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- mobile cards -->
      <ul class="flex flex-col gap-3 md:hidden">
        <li v-for="tx in pagedRows" :key="tx.id">
          <button type="button" class="card-hover w-full rounded-card border border-border bg-surface p-4 text-start" @click="openDetails(tx)">
            <div class="flex items-center justify-between gap-3">
              <span class="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold" :class="view.styles[tx.type].badge">
                <Icon :name="view.styles[tx.type].icon" class="size-3" aria-hidden="true" />{{ $t(`transactions.types.${tx.type}`) }}
              </span>
              <span class="numeric font-semibold" :class="view.styles[tx.type].amount">{{ view.amount(tx) }}</span>
            </div>
            <p class="mt-2 font-semibold">{{ view.description(tx) }}</p>
            <div class="mt-2 flex items-center justify-between gap-3 text-xs text-text-muted">
              <span class="numeric"><bdi>{{ fmt.date(tx.date) }}</bdi> · {{ view.category(tx) }}</span>
              <span class="numeric">{{ view.balance(tx.balanceAfter, tx) }}</span>
            </div>
          </button>
        </li>
      </ul>

      <VPagination v-model="page" :total="rows.length" :per-page="PER_PAGE" />
    </template>

    <!-- details -->
    <VDrawer v-model="detailsOpen" :label="$t('transactions.details.title')">
      <transaction-details v-if="selected" :key="selected.id" :tx="selected" @close="detailsOpen = false" />
    </VDrawer>
  </div>
</template>
