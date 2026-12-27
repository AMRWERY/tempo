<script lang="ts" setup>
const { t } = useI18n();
const fmt = useFormat();
const store = useOvertimeStore();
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

const editPath = (id: string) => localePath({ name: 'overtime-id', params: { id } });


// Only the current work month (21st–20th) is listed here. When a month ends its entries move out of this
// list on their own; they stay in Transactions, with a summary line per ended month.
const today = todayISO();
const hubstaff = useHubstaff();
onMounted(() => hubstaff.ensure());

interface Row {
  key: string;
  date: string;
  notes: string;
  /** overtime minutes; 0 = none that day */
  duration: number;
  /** saved by hand (can be edited/deleted) or read from Hubstaff (read-only) */
  entryId: string | null;
}

// Saved entries plus the days tracked in Hubstaff. A date entered by hand wins over the Hubstaff row for that date.
const monthEntries = computed<Row[]>(() => {
  const manual = store.entries
    .filter((e) => inWorkPeriod(e.date, today))
    .map((e) => ({ key: e.id, date: e.date, notes: e.notes, duration: e.duration, entryId: e.id }));
  const taken = new Set(manual.map((r) => r.date));
  const tracked = (hubstaff.days.value ?? [])
    .filter((d) => !taken.has(d.date) && inWorkPeriod(d.date, today))
    .map((d) => ({
      key: "hs-" + d.date,
      date: d.date,
      notes: t("hubstaff.row.note", { time: fmt.duration(d.worked) }),
      duration: Math.max(0, d.overtime),
      entryId: null,
    }));
  return [...manual, ...tracked].sort((a, b) => b.date.localeCompare(a.date));
});

const PER_PAGE = 10;
const page = ref(1);
const pagedEntries = computed(() => monthEntries.value.slice((page.value - 1) * PER_PAGE, page.value * PER_PAGE));
</script>

<template>
  <div class="flex flex-col gap-6">
    <div class="flex items-start justify-between gap-4">
      <div>
        <h1 class="text-2xl font-bold leading-tight sm:text-[28px]">{{ t("overtime.title") }}</h1>
        <p class="mt-1 text-sm text-text-muted">{{ t("overtime.subtitle") }}</p>
      </div>
      <div class="flex items-center gap-2">
        <VButton :to="localePath('overtime-hubstaff')">
          <Icon name="lucide:refresh-cw" aria-hidden="true" />
          <span class="max-sm:sr-only">{{ t("hubstaff.open") }}</span>
        </VButton>
        <VButton variant="primary" class="max-lg:hidden" :to="localePath('overtime-new')">
          <Icon name="lucide:plus" aria-hidden="true" />
          {{ t("overtime.add") }}
        </VButton>
      </div>
    </div>
    <!-- mobile: floating add button -->
    <VFab :label="t('overtime.add')" :to="localePath('overtime-new')" />

    <work-hours-card v-if="store.loaded" />

    <section aria-labelledby="entries-heading" class="flex flex-col gap-3">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <h2 id="entries-heading" class="text-base font-semibold">{{ t("overtime.entries") }}</h2>
        <nuxt-link-locale :to="localePath('transactions')" class="text-xs text-info hover:underline">{{ t("overtime.reversalNote") }}</nuxt-link-locale>
      </div>

      <!-- loading skeleton (matches final shape) -->
      <div v-if="!store.loaded" class="flex flex-col gap-2" aria-busy="true">
        <div v-for="n in 4" :key="n" class="h-14 animate-pulse rounded-control bg-surface-muted" />
      </div>

      <!-- empty -->
      <VEmptyState
        v-else-if="!monthEntries.length"
        icon="lucide:clock"
        :title="store.entries.length || hubstaff.days.value?.length ? t('overtime.empty.monthTitle') : t('overtime.empty.title')"
        :body="store.entries.length || hubstaff.days.value?.length ? t('overtime.empty.monthBody') : t('overtime.empty.body')"
      />

      <template v-else>
        <!-- desktop table -->
        <div class="hidden overflow-x-auto rounded-card border border-border bg-surface lg:block">
          <table class="w-full text-sm">
            <thead>
              <tr class="bg-surface-muted/60 text-start text-[13px] text-text-muted">
                <th scope="col" class="px-5 py-3 text-start font-medium">{{ t("overtime.list.date") }}</th>
                <th scope="col" class="px-3 py-3 text-start font-medium">{{ t("overtime.list.notes") }}</th>
                <th scope="col" class="px-3 py-3 text-end font-medium">{{ t("overtime.list.duration") }}</th>
                <th scope="col" class="px-5 py-3 text-end font-medium">{{ t("overtime.list.actions") }}</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-border">
              <tr
                v-for="e in pagedEntries"
                :key="e.key"
                class="transition-colors duration-(--motion-fast) hover:bg-surface-muted/50"
                :class="{ 'row-flash': e.entryId && store.lastChangedId === e.entryId }"
              >
                <td class="numeric whitespace-nowrap px-5 py-3.5 font-semibold">{{ fmt.date(e.date) }}</td>
                <td class="max-w-64 truncate px-3 py-3.5 text-text-muted" :title="e.notes">{{ e.notes || "—" }}</td>
                <td class="numeric whitespace-nowrap px-3 py-3.5 text-end font-semibold" :class="e.duration ? 'text-positive' : 'text-text-subtle'">
                  {{ e.duration ? fmt.signedDuration(e.duration) : t("hubstaff.sync.none") }}
                </td>
                <td class="px-5 py-2">
                  <div v-if="e.entryId" class="flex justify-end">
                    <VIconButton icon="lucide:pencil" :label="t('common.edit')" :to="editPath(e.entryId)" />
                    <VIconButton icon="lucide:trash-2" :label="t('common.delete')" danger @click="toDelete = e.entryId" />
                  </div>
                  <p v-else class="text-end text-xs text-text-subtle">{{ t("hubstaff.row.source") }}</p>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- mobile cards -->
        <ul class="flex flex-col gap-3 lg:hidden">
          <li
            v-for="e in pagedEntries"
            :key="e.key"
            class="card-hover rounded-card border border-border bg-surface p-4"
            :class="{ 'row-flash': e.entryId && store.lastChangedId === e.entryId }"
          >
            <div class="flex items-start justify-between gap-3">
              <div>
                <p class="numeric font-semibold">{{ fmt.date(e.date) }}</p>
              </div>
              <p class="numeric font-semibold" :class="e.duration ? 'text-positive' : 'text-text-subtle'">
                {{ e.duration ? fmt.signedDuration(e.duration) : t("hubstaff.sync.none") }}
              </p>
            </div>
            <p v-if="e.notes" class="mt-2 text-sm text-text-muted">{{ e.notes }}</p>
            <div v-if="e.entryId" class="mt-2 flex justify-end">
              <VIconButton icon="lucide:pencil" :label="t('common.edit')" :to="editPath(e.entryId)" />
              <VIconButton icon="lucide:trash-2" :label="t('common.delete')" danger @click="toDelete = e.entryId" />
            </div>
          </li>
        </ul>

        <VPagination v-model="page" :total="monthEntries.length" :per-page="PER_PAGE" />
      </template>
    </section>

    <confirm-dialog
      v-model="confirmOpen"
      :title="t('overtime.delete.title')"
      :message="t('overtime.delete.message')"
      :confirm-label="t('common.delete')"
      @confirm="doDelete"
    />
  </div>
</template>
