<template>
  <nav
    v-if="pageCount > 1"
    :aria-label="t('common.pagination.label')"
    class="flex flex-col items-center justify-between gap-3 sm:flex-row"
  >
    <p class="numeric text-xs text-text-subtle">
      {{
        t("common.pagination.range", {
          from: fmt.number(from),
          to: fmt.number(to),
          total: fmt.number(total),
        })
      }}
    </p>
    <ul class="flex flex-wrap items-center justify-center gap-1">
      <li>
        <button
          type="button"
          :class="[
            btn,
            'text-text-muted hover:bg-surface-muted hover:text-text',
          ]"
          :disabled="page <= 1"
          :aria-label="t('common.pagination.prev')"
          @click="go(page - 1)"
        >
          <Icon
            name="lucide:chevron-left"
            class="size-4 rtl:rotate-180"
            aria-hidden="true"
          />
        </button>
      </li>
      <li v-for="(it, i) in items" :key="it ?? `gap-${i}`">
        <span
          v-if="it === null"
          class="grid size-9 place-items-center text-text-subtle"
          aria-hidden="true"
          >…</span
        >
        <button
          v-else
          type="button"
          :class="[
            btn,
            'numeric',
            it === page
              ? 'bg-primary text-on-primary'
              : 'text-text-muted hover:bg-surface-muted hover:text-text',
          ]"
          :aria-label="t('common.pagination.page', { n: it })"
          :aria-current="it === page ? 'page' : undefined"
          @click="go(it)"
        >
          {{ fmt.number(it) }}
        </button>
      </li>
      <li>
        <button
          type="button"
          :class="[
            btn,
            'text-text-muted hover:bg-surface-muted hover:text-text',
          ]"
          :disabled="page >= pageCount"
          :aria-label="t('common.pagination.next')"
          @click="go(page + 1)"
        >
          <Icon
            name="lucide:chevron-right"
            class="size-4 rtl:rotate-180"
            aria-hidden="true"
          />
        </button>
      </li>
    </ul>
  </nav>
</template>

<script lang="ts" setup>
const props = withDefaults(
  defineProps<{ total: number; perPage?: number; siblings?: number }>(),
  {
    perPage: 10,
    siblings: 1,
  },
);

const page = defineModel<number>({ default: 1 });

const { t } = useI18n();
const fmt = useFormat();

const pageCount = computed(() =>
  Math.max(1, Math.ceil(props.total / props.perPage)),
);
const from = computed(() =>
  props.total ? (page.value - 1) * props.perPage + 1 : 0,
);
const to = computed(() => Math.min(page.value * props.perPage, props.total));

// Keep the page valid when the total shrinks (e.g. after deleting the last item on a page).
watch(
  pageCount,
  (n) => {
    if (page.value > n) page.value = n;
  },
  { immediate: true },
);

const go = (p: number) => {
  page.value = Math.min(Math.max(1, p), pageCount.value);
};

// 1 … 4 5 6 … 10  (null = ellipsis)
const items = computed<(number | null)[]>(() => {
  const last = pageCount.value;
  const s = props.siblings;
  if (last <= 5 + s * 2) return Array.from({ length: last }, (_, i) => i + 1);
  const start = Math.max(2, page.value - s);
  const end = Math.min(last - 1, page.value + s);
  const out: (number | null)[] = [1];
  if (start > 2) out.push(null);
  for (let i = start; i <= end; i++) out.push(i);
  if (end < last - 1) out.push(null);
  out.push(last);
  return out;
});

const btn =
  "grid size-9 place-items-center rounded-lg text-sm font-medium transition-colors duration-(--motion-fast) disabled:pointer-events-none disabled:opacity-40";
</script>