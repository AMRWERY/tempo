<script lang="ts" setup>
const { t } = useI18n();
const route = useRoute();
const localePath = useLocalePath();
const store = useOvertimeStore();
const mounted = useMounted();
useSeoMeta({ title: () => `${t("overtime.form.editTitle")} · Tempo` });

const entry = computed(() => store.entries.find((e) => e.id === route.params.id) ?? null);
const draft = useState("overtime-draft");
const back = () => {
  draft.value = null;
  return navigateTo(localePath("overtime"));
};
</script>

<template>
  <overtime-form-page :title="$t('overtime.form.editTitle')" :subtitle="$t('overtime.form.pageSubtitle')">
    <overtime-form v-if="entry" :entry="entry" @saved="back" @cancel="back" />
    <div v-else-if="!mounted" class="h-64 animate-pulse rounded-control bg-surface-muted" aria-busy="true" />
    <div v-else class="py-8 text-center">
      <p class="font-semibold">{{ $t("overtime.form.notFound") }}</p>
      <VButton class="mt-4" :to="localePath('overtime')">{{ $t("overtime.form.backTo") }}</VButton>
    </div>
  </overtime-form-page>
</template>
