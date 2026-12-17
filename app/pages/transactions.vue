<script lang="ts" setup>
import type { Transaction, TransactionFilters } from "~/types";

const { t } = useI18n();
const fmt = useFormat();
const ledger = useLedgerStore();
const view = useTransactionView();
usePageSeo({ title: () => t("nav.transactions"), description: () => t("transactions.subtitle"), index: false });

// Filters live in useState so a language switch does not reset them.
const filters = useState<TransactionFilters>("tx-filters", () => ({ search: "", range: "all", category: "all", leaveType: "all" }));
const isFiltered = computed(() => Object.entries(filters.value).some(([k, v]) => v !== (k === "search" ? "" : "all")));
const reset = () => (filters.value = { search: "", range: "all", category: "all", leaveType: "all" });

const all = computed(() =>
  [...ledger.transactions].sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt)),
);

const countShown = useAnimatedNumber(() => all.value.length);

const leaveTypes = computed(() => [...new Set(all.value.map((x) => view.leaveName(x)).filter(Boolean))] as string[]);

const cutoff = (range: string) => {
  const d = new Date();
  if (range === "days7") d.setDate(d.getDate() - 7);
  else if (range === "days30") d.setDate(d.getDate() - 30);
  else if (range === "month") return workPeriod(todayISO()).start;
  else if (range === "year") d.setMonth(0, 1);
  else return "";
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
};

const rows = computed(() => {
  const q = filters.value.search.trim().toLowerCase();
  const from = cutoff(filters.value.range);
  return all.value.filter((tx) => {
    if (from && tx.date < from) return false;
    if (filters.value.category === "overtime" && tx.balanceKey !== "overtime") return false;
    if (filters.value.category === "leave" && tx.balanceKey === "overtime") return false;
    if (filters.value.leaveType !== "all" && view.leaveName(tx) !== filters.value.leaveType) return false;
    if (q && !`${view.description(tx)} ${tx.note ?? ""} ${view.category(tx)}`.toLowerCase().includes(q)) return false;
    return true;
  });
});

const rangeOptions = ["all", "days7", "days30", "month", "year"].map((v) => ({ value: v, label: t(`transactions.dates.${v}`) }));
const categoryOptions = ["all", "overtime", "leave"].map((v) => ({ value: v, label: t(`transactions.categories.${v}`) }));
const leaveTypeOptions = computed(() => [
  { value: "all", label: t("transactions.allLeaveTypes") },
  ...leaveTypes.value.map((n) => ({ value: n, label: n })),
]);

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

    <!-- compact filters -->
    <section class="rounded-card border border-border bg-surface p-4" :aria-label="$t('transactions.filters')">
      <div class="grid grid-cols-2 gap-3 md:grid-cols-[1.6fr_1fr_1fr_1fr_auto] md:items-end">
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
        <VSelect v-model="filters.category" :label="$t('transactions.category')" :options="categoryOptions" />
        <VSelect
          v-model="filters.leaveType"
          :label="$t('transactions.leaveType')"
          :options="leaveTypeOptions"
          :disabled="filters.category === 'overtime' || !leaveTypes.length"
          class="max-md:col-span-2"
        />
        <VButton variant="ghost" class="max-md:col-span-2" :disabled="!isFiltered" @click="reset">{{ $t("transactions.reset") }}</VButton>
      </div>
    </section>

    <!-- loading -->
    <div v-if="!ledger.loaded" class="flex flex-col gap-2" aria-busy="true">
      <div v-for="n in 5" :key="n" class="h-14 animate-pulse rounded-control bg-surface-muted" />
    </div>

    <!-- load error -->
    <state-panel v-else-if="ledger.loadError" tone="danger" icon="lucide:triangle-alert" :title="$t('transactions.error.title')" :body="$t('transactions.error.body')">
      <VButton variant="primary" @click="reloadNuxtApp()">
        <Icon name="lucide:refresh-cw" aria-hidden="true" />{{ $t("transactions.error.retry") }}
      </VButton>
    </state-panel>

    <!-- first use -->
    <state-panel v-else-if="!all.length" icon="lucide:arrow-left-right" :title="$t('transactions.empty.title')" :body="$t('transactions.empty.body')">
      <VButton variant="primary" :to="useLocalePath()('overtime-new')">
        <Icon name="lucide:plus" aria-hidden="true" />{{ $t("overtime.add") }}
      </VButton>
    </state-panel>

    <!-- filtered to nothing -->
    <state-panel v-else-if="!rows.length" icon="lucide:search-x" :title="$t('transactions.noResults.title')" :body="$t('transactions.noResults.body')">
      <VButton @click="reset">{{ $t("transactions.reset") }}</VButton>
    </state-panel>

    <template v-else>
      <!-- desktop table -->
      <div class="hidden overflow-hidden rounded-card border border-border bg-surface md:block">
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
              v-for="tx in rows"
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
        <li v-for="tx in rows" :key="tx.id">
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
    </template>

    <!-- details -->
    <VDrawer v-model="detailsOpen" :label="$t('transactions.details.title')">
      <transaction-details v-if="selected" :key="selected.id" :tx="selected" @close="detailsOpen = false" />
    </VDrawer>
  </div>
</template>
