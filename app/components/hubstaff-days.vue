<template>
  <section v-if="hs.connected.value" class="flex flex-col gap-3" aria-labelledby="hs-heading">
    <div class="flex flex-wrap items-center justify-between gap-2">
      <h2 id="hs-heading" class="text-base font-semibold">{{ t("hubstaff.overview.title") }}</h2>
      <button
        type="button"
        class="inline-flex items-center gap-1.5 text-xs text-info hover:underline disabled:opacity-60"
        :disabled="hs.loading.value"
        @click="hs.load()"
      >
        <Icon name="lucide:refresh-cw" class="size-3.5" :class="{ 'animate-spin': hs.loading.value }" aria-hidden="true" />
        {{ t("hubstaff.overview.refresh") }}
      </button>
    </div>

    <div v-if="hs.loading.value && !hs.days.value" class="h-14 animate-pulse rounded-control bg-surface-muted" aria-busy="true" />
    <p v-else-if="!hs.days.value?.length" class="rounded-card border border-border bg-surface p-4 text-sm text-text-muted">
      {{ t("hubstaff.sync.empty") }}
    </p>
    <template v-else>
      <ul class="divide-y divide-border rounded-card border border-border bg-surface">
        <li v-for="d in hs.days.value" :key="d.date" class="flex items-center justify-between gap-3 px-4 py-2.5 text-sm">
          <span class="font-medium">{{ fmt.date(d.date) }}</span>
          <span class="text-text-muted">{{ t("hubstaff.sync.worked", { time: fmt.duration(d.worked) }) }}</span>
          <span class="numeric min-w-24 text-end font-semibold" :class="d.overtime > 0 ? 'text-positive' : 'text-text-subtle'">
            <template v-if="d.overtime > 0">+{{ fmt.duration(d.overtime) }}</template>
            <template v-else>{{ t("hubstaff.sync.none") }}</template>
          </span>
        </li>
      </ul>
    </template>
  </section>
</template>

<script lang="ts" setup>
const { t } = useI18n();
const fmt = useFormat();
const hs = useHubstaff();

onMounted(() => hs.ensure());
</script>
