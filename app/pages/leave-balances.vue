<script lang="ts" setup>
import type { LeaveAction, LeaveType } from "#shared/types";

const { t } = useI18n();
const fmt = useFormat();
const store = useLeaveStore();
const view = useTransactionView();
usePageSeo({ title: () => t("nav.leaveBalances"), description: () => t("leave.subtitle"), index: false });

const ledger = useLedgerStore();
// vacation days used this calendar year (days-unit leave only), net of corrections
const year = String(new Date().getFullYear());
const usedThisYear = computed(() => {
  const byId = new Map(ledger.transactions.map((x) => [x.id, x]));
  const net = ledger.transactions
    .filter((x) => x.unit === "days" && x.date.startsWith(year))
    .filter((x) => x.type === "leave_used" || (x.type === "reversal" && byId.get(x.reversalOf ?? "")?.type === "leave_used"))
    .reduce((s, x) => s + x.amount, 0);
  return Math.max(0, -net);
});
const remainingDays = computed(() => Math.max(0, WORK.annualLeaveDays - usedThisYear.value));
const usedPct = computed(() => Math.min(100, (usedThisYear.value / WORK.annualLeaveDays) * 100));
const remainingShown = useAnimatedNumber(remainingDays);

const typeOpen = ref(false);
const editingType = ref<LeaveType | null>(null);
const openType = (type: LeaveType | null = null) => {
  editingType.value = type;
  typeOpen.value = true;
};
const action = ref<{ type: LeaveType; kind: LeaveAction } | null>(null);
const actionOpen = ref(false); // `action` is kept after closing so the dialog animates out with its content
const openAction = (type: LeaveType, kind: LeaveAction) => {
  action.value = { type, kind };
  actionOpen.value = true;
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
const actionMeta = {
  add: { icon: "lucide:circle-plus", tone: "positive" },
  use: { icon: "lucide:circle-minus", tone: "danger" },
  adjust: { icon: "lucide:sliders-horizontal", tone: "warning" },
} as const;
const actions = [
  { kind: "add", variant: "secondary" },
  { kind: "use", variant: "secondary" },
  { kind: "adjust", variant: "ghost" },
] as const;
</script>

<template>
  <div class="flex flex-col gap-6">
    <div class="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
      <div>
        <h1 class="text-[28px] font-bold leading-tight">{{ $t("nav.leaveBalances") }}</h1>
        <p class="mt-1 text-sm text-text-muted">{{ $t("leave.subtitle") }}</p>
      </div>
      <VButton variant="primary" class="w-full sm:w-auto" @click="openType()">
        <Icon name="lucide:plus" aria-hidden="true" />{{ $t("leave.addType") }}
      </VButton>
    </div>

    <div v-if="!store.loaded" class="grid gap-4 md:grid-cols-2" aria-busy="true">
      <div v-for="n in 4" :key="n" class="h-40 animate-pulse rounded-card bg-surface-muted" />
    </div>

    <state-panel v-else-if="!store.types.length" icon="lucide:calendar-check" :title="$t('leave.empty.title')" :body="$t('leave.empty.body')">
      <VButton variant="primary" @click="openType()">
        <Icon name="lucide:plus" aria-hidden="true" />{{ $t("leave.addType") }}
      </VButton>
    </state-panel>

    <template v-else>
      <!-- Totals are per unit: days and hours are never added together. -->
      <section class="grid grid-cols-2 gap-4" :aria-label="$t('leave.totals')">
        <div v-for="g in store.totals" :key="g.unit" class="enter-up rounded-card border border-border bg-surface p-4 sm:p-5">
          <div class="flex items-center justify-between gap-2">
            <h2 class="text-[13px] font-medium text-text-muted">
              <span class="max-sm:hidden">{{ $t(`leave.total.${g.unit}`) }}</span>
              <span class="sm:hidden">{{ $t(`leave.totalShort.${g.unit}`) }}</span>
            </h2>
            <span class="numeric max-sm:hidden rounded-full bg-surface-muted px-2.5 py-1 text-xs font-medium text-text-muted">{{ $t("leave.typeCount", g.count, { named: { n: fmt.number(g.count) } }) }}</span>
          </div>
          <div class="mt-3 flex flex-wrap items-end justify-between gap-x-3">
            <p class="numeric text-2xl font-bold text-positive sm:text-3xl"><animated-value :value="g.total" :format="(n: number) => view.value(n, g.unit)" /></p>
            <p class="pb-1 text-xs text-info max-sm:hidden">{{ $t(`leave.totalNote.${g.unit}`) }}</p>
          </div>
        </div>
      </section>

      <section class="enter-up rounded-card border border-border bg-surface p-4 sm:p-5" :aria-label="$t('work.annualTitle')">
        <div class="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 class="text-[13px] font-medium text-text-muted">{{ $t("work.annualTitle", { year }) }}</h2>
            <p class="numeric mt-2 text-2xl font-bold text-positive sm:text-3xl">{{ $t("work.annualLeft", { n: dec(remainingShown) }) }}</p>
          </div>
          <p class="numeric pb-1 text-xs text-text-subtle">{{ $t("work.annualUsed", { used: dec(usedThisYear), total: fmt.number(WORK.annualLeaveDays) }) }}</p>
        </div>
        <div class="mt-3 h-2 overflow-hidden rounded-full bg-surface-muted" role="progressbar" :aria-valuenow="Math.round(usedPct)" aria-valuemin="0" aria-valuemax="100" :aria-label="$t('work.annualTitle')">
          <div class="h-full rounded-full bg-primary transition-[width] duration-(--motion-smooth) ease-(--ease-standard)" :style="{ width: `${usedPct}%` }" />
        </div>
      </section>

      <ul class="grid gap-4 md:grid-cols-2">
        <li
          v-for="type in store.types"
          :key="type.id"
          class="enter-up card-hover rounded-card border border-border bg-surface p-4 sm:p-5"
          :class="{ 'row-flash': store.lastChangedId === type.id }"
        >
          <div class="flex items-start justify-between gap-3">
            <div class="min-w-0">
              <h2 class="flex items-center gap-2 text-lg font-semibold">
                <span v-if="type.color !== 'none'" class="size-2.5 shrink-0 rounded-full" :class="`bg-${type.color}`" aria-hidden="true" />
                <span class="truncate">{{ type.name }}</span>
                <VIconButton icon="lucide:pencil" :label="$t('leave.editType')" class="-my-1 !size-9 md:!size-7" @click="openType(type)" />
              </h2>
              <p class="mt-0.5 text-xs text-text-muted">{{ $t("leave.availableIn", { unit: $t(`leave.units.${type.unit}`) }) }}</p>
            </div>
            <p class="numeric shrink-0 text-2xl font-bold text-positive sm:text-[28px]"><animated-value :value="store.statsOf(type.id).available" :format="(n: number) => view.value(n, type.unit)" /></p>
          </div>
          <p v-if="type.description" class="mt-2 text-xs text-text-subtle">{{ type.description }}</p>

          <dl class="mt-4 grid grid-cols-4 gap-2 rounded-control border border-border bg-surface-muted/60 px-3 py-2.5">
            <div v-for="s in cardStats(type)" :key="s.key">
              <dt class="text-[11px] text-info">
                <span class="max-sm:hidden">{{ $t(`leave.stats.${s.key}`) }}</span>
                <span class="sm:hidden">{{ $t(`leave.statsShort.${s.key}`) }}</span>
              </dt>
              <dd class="numeric mt-0.5 text-sm font-semibold" :class="s.tone">{{ s.value }}<span class="sr-only"> {{ $t(`leave.units.${type.unit}`) }}</span></dd>
            </div>
          </dl>

          <div class="mt-4 grid grid-cols-3 gap-2 border-t border-border pt-4 sm:flex sm:flex-wrap">
            <VButton
              v-for="a in actions"
              :key="a.kind"
              :variant="a.variant"
              class="min-h-11 px-3 text-xs sm:min-h-10 sm:px-4"
              @click="openAction(type, a.kind)"
            >
              <span class="max-sm:hidden">{{ $t(`leave.actions.${a.kind}`) }}</span>
              <span class="sm:hidden">{{ $t(`leave.actionsShort.${a.kind}`) }}</span>
            </VButton>
          </div>
        </li>
      </ul>
    </template>

    <VDialog v-model="typeOpen" :title="$t(editingType ? 'leave.editType' : 'leave.addType')" :description="$t('leave.form.dialogSubtitle')">
      <leave-type-form :type="editingType" @saved="typeOpen = false" @cancel="typeOpen = false" />
    </VDialog>

    <VDialog
      v-model="actionOpen"
      :title="action ? $t(`leave.actions.${action.kind}`) : ''"
      :description="action ? $t('leave.form.typeUnit', { name: action.type.name, unit: $t(`leave.units.${action.type.unit}`) }) : undefined"
      :icon="action ? actionMeta[action.kind].icon : undefined"
      :tone="action ? actionMeta[action.kind].tone : undefined"
    >
      <leave-action-form v-if="action" v-model:kind="action.kind" :type="action.type" @saved="actionOpen = false" @cancel="actionOpen = false" />
    </VDialog>
  </div>
</template>
