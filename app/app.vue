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
const url = useRequestURL();
const route = useRoute();
const canonical = computed(() => url.origin + route.path);

useHead({
  titleTemplate: (title) => (title && title !== "Tempo" ? `${title} · Tempo` : "Tempo"),
  link: [{ rel: "canonical", href: canonical }],
  meta: [{ name: "theme-color", content: "#0b1020" }],
});

// Site-wide defaults; pages override title/description through usePageSeo().
useSeoMeta({
  title: "Tempo",
  description: () => t("app.description"),
  ogSiteName: "Tempo",
  ogType: "website",
  ogUrl: canonical,
  ogLocale: () => (locale.value === "ar" ? "ar_AR" : "en_US"),
  ogLocaleAlternate: () => (locale.value === "ar" ? ["en_US"] : ["ar_AR"]),
  twitterCard: "summary",
  applicationName: "Tempo",
});
</script>
