<script lang="ts" setup>
const { t } = useI18n();
const fmt = useFormat();
const store = useOvertimeStore();
const ledger = useLedgerStore();
const localePath = useLocalePath();
const toast = useToast();

usePageSeo({ title: () => t("nav.overtime"), description: () => t("overtime.subtitle"), index: false });


const toDelete = ref<string | null>(null);
const confirmOpen = computed({
  get: () => !!toDelete.value,
  set: (v) => !v && (toDelete.value = null),
});
const doDelete = async () => {
  if (!toDelete.value) return;
  try {
    await store.remove(toDelete.value);
    toast.success(t("overtime.toast.deleted"));
  } catch {
    toast.error(t("common.error"));
  }
};

const move = ref<"use" | "adjust" | null>(null);
const moveKind = ref<"use" | "adjust">("use");
const moveOpen = computed({ get: () => move.value !== null, set: (v) => !v && (move.value = null) });
const openMove = (k: "use" | "adjust") => {
  moveKind.value = k;
  move.value = k;
};
const moveMeta = {
  use: { icon: "lucide:circle-minus", tone: "danger", title: "overtime.move.titleUse", sub: "overtime.move.subUse" },
  adjust: { icon: "lucide:sliders-horizontal", tone: "warning", title: "overtime.move.titleAdjust", sub: "overtime.move.subAdjust" },
} as const;

const editPath = (id: string) => localePath({ name: 'overtime-id', params: { id } });


const today = todayISO();
const monthPrefix = today.slice(0, 7);
const monthTotal = computed(() =>
  store.entries.filter((e) => e.date.startsWith(monthPrefix)).reduce((s, e) => s + e.duration, 0),
);

// Brief count-up when balances or counts change.
const balanceShown = useAnimatedNumber(() => ledger.overtimeBalance);
const monthShown = useAnimatedNumber(monthTotal);
const countShown = useAnimatedNumber(() => store.entries.length);

const PER_PAGE = 10;
const page = ref(1);
const pagedEntries = computed(() => store.entries.slice((page.value - 1) * PER_PAGE, page.value * PER_PAGE));

const timeRange = (e: (typeof store.entries)[number]) => {
  if (e.method === "manual") return t("overtime.list.manual");
  const base = `${e.start} – ${e.end}`;
  const day = e.overnight ? ` ${t("overtime.list.nextDay")}` : "";
  const brk = e.breakMin ? ` (${t("overtime.list.break", { m: e.breakMin })})` : "";
  return base + day + brk;
};
</script>

<template>
  <div class="flex flex-col gap-6">
    <div class="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
      <div>
        <h1 class="text-[28px] font-bold leading-tight">{{ $t("overtime.title") }}</h1>
        <p class="mt-1 text-sm text-text-muted">{{ $t("overtime.subtitle") }}</p>
      </div>
      <div class="flex flex-col gap-3 sm:flex-row">
        <VButton class="w-full sm:w-auto" @click="openMove('use')">
          <Icon name="lucide:circle-minus" aria-hidden="true" />{{ $t("overtime.move.open") }}
        </VButton>
        <VButton variant="primary" class="w-full sm:w-auto" :to="localePath('overtime-new')">
        <Icon name="lucide:plus" aria-hidden="true" />
        {{ $t("overtime.add") }}
      </VButton>
      </div>
    </div>

    <work-hours-card v-if="store.loaded" />

    <section class="grid gap-4 md:grid-cols-2" :aria-label="$t('overtime.summary')">
      <div class="enter-up rounded-card border border-border bg-surface p-5">
        <div class="flex items-center justify-between gap-3">
          <h2 class="text-[13px] font-medium text-text-muted">{{ $t("overtime.available") }}</h2>
          <span class="inline-flex items-center gap-1 rounded-full bg-positive-soft px-2.5 py-1 text-xs font-semibold text-positive">
            <Icon name="lucide:plus" class="size-3" aria-hidden="true" />{{ $t("overtime.earned") }}
          </span>
        </div>
        <div class="mt-3 flex items-end justify-between gap-3">
          <p class="numeric text-3xl font-bold text-positive">{{ fmt.duration(Math.round(balanceShown)) }}</p>
          <p class="pb-1 text-xs text-text-subtle">{{ $t("overtime.currentBalance") }}</p>
        </div>
      </div>
      <div class="enter-up rounded-card border border-border bg-surface p-5" style="animation-delay: 40ms">
        <div class="flex items-center justify-between gap-3">
          <h2 class="text-[13px] font-medium text-text-muted">{{ $t("overtime.recordedIn", { month: fmt.month(today) }) }}</h2>
          <span class="numeric grid size-6 place-items-center rounded-full bg-surface-muted text-xs font-semibold">{{ fmt.number(Math.round(countShown)) }}</span>
        </div>
        <div class="mt-3 flex items-end justify-between gap-3">
          <p class="numeric text-3xl font-bold">{{ fmt.duration(Math.round(monthShown)) }}</p>
          <p class="pb-1 text-xs text-text-subtle">{{ $t("overtime.savedEntries", store.entries.length, { named: { n: fmt.number(Math.round(countShown)) } }) }}</p>
        </div>
      </div>
    </section>

    <section aria-labelledby="entries-heading" class="flex flex-col gap-3">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <h2 id="entries-heading" class="text-base font-semibold">{{ $t("overtime.entries") }}</h2>
        <nuxt-link-locale :to="localePath('transactions')" class="text-xs text-info hover:underline">{{ $t("overtime.reversalNote") }}</nuxt-link-locale>
      </div>

      <!-- loading skeleton (matches final shape) -->
      <div v-if="!store.loaded" class="flex flex-col gap-2" aria-busy="true">
        <div v-for="n in 4" :key="n" class="h-14 animate-pulse rounded-control bg-surface-muted" />
      </div>

      <!-- empty -->
      <state-panel v-else-if="!store.entries.length" icon="lucide:clock" :title="$t('overtime.empty.title')" :body="$t('overtime.empty.body')">
        <VButton variant="primary" :to="localePath('overtime-new')">
          <Icon name="lucide:plus" aria-hidden="true" />{{ $t("overtime.add") }}
        </VButton>
      </state-panel>

      <template v-else>
        <!-- desktop table -->
        <div class="hidden overflow-hidden rounded-card border border-border bg-surface md:block">
          <table class="w-full text-sm">
            <thead>
              <tr class="bg-surface-muted/60 text-start text-[13px] text-text-muted">
                <th scope="col" class="px-5 py-3 text-start font-medium">{{ $t("overtime.list.date") }}</th>
                <th scope="col" class="px-3 py-3 text-start font-medium">{{ $t("overtime.list.timeRange") }}</th>
                <th scope="col" class="px-3 py-3 text-start font-medium">{{ $t("overtime.list.notes") }}</th>
                <th scope="col" class="px-3 py-3 text-end font-medium">{{ $t("overtime.list.duration") }}</th>
                <th scope="col" class="px-5 py-3 text-end font-medium">{{ $t("overtime.list.actions") }}</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-border">
              <tr
                v-for="e in pagedEntries"
                :key="e.id"
                class="transition-colors duration-(--motion-fast) hover:bg-surface-muted/50"
                :class="{ 'row-flash': store.lastChangedId === e.id }"
              >
                <td class="numeric whitespace-nowrap px-5 py-3.5 font-semibold">{{ fmt.date(e.date) }}</td>
                <td class="numeric px-3 py-3.5 text-text-muted"><bdi>{{ timeRange(e) }}</bdi></td>
                <td class="max-w-64 truncate px-3 py-3.5 text-text-muted" :title="e.notes">{{ e.notes || "—" }}</td>
                <td class="numeric whitespace-nowrap px-3 py-3.5 text-end font-semibold text-positive">{{ fmt.signedDuration(e.duration) }}</td>
                <td class="px-5 py-2">
                  <div class="flex justify-end">
                    <VIconButton icon="lucide:pencil" :label="$t('common.edit')" :to="editPath(e.id)" />
                
                    <VIconButton icon="lucide:trash-2" :label="$t('common.delete')" danger @click="toDelete = e.id" />
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- mobile cards -->
        <ul class="flex flex-col gap-3 md:hidden">
          <li
            v-for="e in pagedEntries"
            :key="e.id"
            class="card-hover rounded-card border border-border bg-surface p-4"
            :class="{ 'row-flash': store.lastChangedId === e.id }"
          >
            <div class="flex items-start justify-between gap-3">
              <div>
                <p class="numeric font-semibold">{{ fmt.date(e.date) }}</p>
                <p class="numeric mt-0.5 text-xs text-text-muted"><bdi>{{ timeRange(e) }}</bdi></p>
              </div>
              <p class="numeric font-semibold text-positive">{{ fmt.signedDuration(e.duration) }}</p>
            </div>
            <p v-if="e.notes" class="mt-2 text-sm text-text-muted">{{ e.notes }}</p>
            <div class="mt-2 flex justify-end">
              <VIconButton icon="lucide:pencil" :label="$t('common.edit')" :to="editPath(e.id)" />
          
              <VIconButton icon="lucide:trash-2" :label="$t('common.delete')" danger @click="toDelete = e.id" />
            </div>
          </li>
        </ul>

        <VPagination v-model="page" :total="store.entries.length" :per-page="PER_PAGE" />
      </template>
    </section>

    <VDialog
      v-model="moveOpen"
      :title="$t(moveMeta[moveKind].title)"
      :description="$t(moveMeta[moveKind].sub)"
      :icon="moveMeta[moveKind].icon"
      :tone="moveMeta[moveKind].tone"
    >
      <overtime-movement-form v-model:kind="moveKind" @saved="move = null" @cancel="move = null" />
    </VDialog>

    <confirm-dialog
      v-model="confirmOpen"
      :title="$t('overtime.delete.title')"
      :message="$t('overtime.delete.message')"
      :confirm-label="$t('common.delete')"
      @confirm="doDelete"
    />
  </div>
</template>
