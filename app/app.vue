<template>
  <div>
    <NuxtRouteAnnouncer />
    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>
  </div>
</template>

<script lang="ts" setup>
const { locale } = useI18n();

useHead({
  htmlAttrs: {
    lang: computed(() => locale.value),
    dir: computed(() => (locale.value === "ar" ? "rtl" : "ltr")),
  },
});

const { t } = useI18n();
useSeoMeta({
  title: "Tempo",
  ogTitle: "Tempo",
  description: () => t("app.description"),
  ogDescription: () => t("app.description"),
});
</script>
