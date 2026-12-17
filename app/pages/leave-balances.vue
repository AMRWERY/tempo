<script lang="ts" setup>
import type { LeaveType } from "~/types";

const { t } = useI18n();
const fmt = useFormat();
const store = useLeaveStore();
const view = useTransactionView();
usePageSeo({ title: () => t("nav.leaveBalances"), description: () => t("leave.subtitle"), index: false });

const ledger = useLedgerStore();
// vacation days used in the current work year (13 Jul – 12 Jul, days-unit leave only), net of corrections
const yearPeriod = workYear(todayISO());
const year = fmt.yearRange(todayISO());
const usedThisYear = computed(() => {
  const byId = new Map(ledger.transactions.map((x) => [x.id, x]));
  const net = ledger.transactions
    .filter((x) => x.unit === "days" && x.date >= yearPeriod.start && x.date <= yearPeriod.end)
    .filter((x) => x.type === "leave_used" || (x.type === "reversal" && byId.get(x.reversalOf ?? "")?.type === "leave_used"))
    .reduce((s, x) => s + x.amount, 0);
  return Math.max(0, -net);
});
const remainingDays = computed(() => Math.max(0, WORK.annualLeaveDays - usedThisYear.value));
const usedPct = computed(() => Math.min(100, (usedThisYear.value / WORK.annualLeaveDays) * 100));
const remainingShown = useAnimatedNumber(remainingDays);

const PER_PAGE = 10;
const page = ref(1);
const pagedTypes = computed(() => store.types.slice((page.value - 1) * PER_PAGE, page.value * PER_PAGE));

const typeOpen = ref(false);
const editingType = ref<LeaveType | null>(null);
const openType = (type: LeaveType | null = null) => {
  editingType.value = type;
  typeOpen.value = true;
};
const dec = (n: number, signed = false) => {
  const s = new Intl.NumberFormat(fmt.tag.value, { minimumFractionDigits: 1, maximumFractionDigits: 2 }).format(Math.abs(n));
  return signed ? `${n < 0 ? "−" : "+"}${s}` : s;
};
const cardStats = (type: LeaveType) => {
  const s = store.statsOf(type.id);
  return [
    { key: "opening", value: dec(s.opening), tone: "" },
    { key: "additions", value: dec(s.additions, true), tone: "text-positive" },
    { key: "used", value: dec(s.used, true), tone: s.used < 0 ? "text-danger" : "" },
    { key: "adjustments", value: s.adjustments === 0 ? dec(0) : dec(s.adjustments, true), tone: "" },
  ];
};
</script>

<template>
  <div class="flex flex-col gap-6">
    <div class="flex items-start justify-between gap-4">
      <div>
        <h1 class="text-2xl font-bold leading-tight sm:text-[28px]">{{ t("nav.leaveBalances") }}</h1>
        <p class="mt-1 text-sm text-text-muted">{{ t("leave.subtitle") }}</p>
      </div>
      <VButton variant="primary" class="max-lg:hidden" @click="openType()">
        <Icon name="lucide:plus" aria-hidden="true" />{{ t("leave.addType") }}
      </VButton>
    </div>
    <!-- mobile: floating add button -->
    <VFab :label="t('leave.addType')" @click="openType()" />

    <div v-if="!store.loaded" class="grid gap-4 lg:grid-cols-2" aria-busy="true">
      <div v-for="n in 4" :key="n" class="h-40 animate-pulse rounded-card bg-surface-muted" />
    </div>

    <VEmptyState v-else-if="!store.types.length" icon="lucide:calendar-check" :title="t('leave.empty.title')" :body="t('leave.empty.body')" />

    <template v-else>
      <section class="enter-up rounded-card border border-border bg-surface p-4 sm:p-5" :aria-label="t('work.annualTitle')">
        <div class="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 class="text-[13px] font-medium text-text-muted">{{ t("work.annualTitle", { year }) }}</h2>
            <p class="numeric mt-2 text-2xl font-bold text-positive sm:text-3xl">{{ t("work.annualLeft", { n: dec(remainingShown) }) }}</p>
          </div>
          <p class="numeric pb-1 text-xs text-text-subtle">{{ t("work.annualUsed", { used: dec(usedThisYear), total: fmt.number(WORK.annualLeaveDays) }) }}</p>
        </div>
        <div class="mt-3 h-2 overflow-hidden rounded-full bg-surface-muted" role="progressbar" :aria-valuenow="Math.round(usedPct)" aria-valuemin="0" aria-valuemax="100" :aria-label="t('work.annualTitle')">
          <div class="h-full rounded-full bg-primary transition-[width] duration-(--motion-smooth) ease-(--ease-standard)" :style="{ width: `${usedPct}%` }" />
        </div>
      </section>

      <ul class="grid gap-4 lg:grid-cols-2">
        <li
          v-for="type in pagedTypes"
          :key="type.id"
          class="enter-up card-hover rounded-card border border-border bg-surface p-4 sm:p-5"
          :class="{ 'row-flash': store.lastChangedId === type.id }"
        >
          <div class="flex items-start justify-between gap-3">
            <div class="min-w-0">
              <h2 class="flex items-center gap-2 text-lg font-semibold">
                <span v-if="type.color !== 'none'" class="size-2.5 shrink-0 rounded-full" :class="`bg-${type.color}`" aria-hidden="true" />
                <span class="truncate">{{ type.name }}</span>
                <VIconButton icon="lucide:pencil" :label="t('leave.editType')" class="-my-1 !size-9 lg:!size-7" @click="openType(type)" />
              </h2>
            </div>
          </div>
          <p v-if="type.description" class="mt-2 text-xs text-text-subtle">{{ type.description }}</p>

          <dl class="mt-4 grid grid-cols-4 gap-2 rounded-control border border-border bg-surface-muted/60 px-3 py-2.5">
            <div v-for="s in cardStats(type)" :key="s.key">
              <dt class="text-[11px] text-info">
                <span class="max-sm:hidden">{{ t(`leave.stats.${s.key}`) }}</span>
                <span class="sm:hidden">{{ t(`leave.statsShort.${s.key}`) }}</span>
              </dt>
              <dd class="numeric mt-0.5 text-sm font-semibold" :class="s.tone">{{ s.value }}<span class="sr-only"> {{ t(`leave.units.${type.unit}`) }}</span></dd>
            </div>
          </dl>
        </li>
      </ul>

      <VPagination v-model="page" :total="store.types.length" :per-page="PER_PAGE" />
    </template>

    <VDialog v-model="typeOpen" :title="t(editingType ? 'leave.editType' : 'leave.addType')" :description="t('leave.form.dialogSubtitle')">
      <leave-type-form :type="editingType" @saved="typeOpen = false" @cancel="typeOpen = false" />
    </VDialog>
  </div>
</template>
