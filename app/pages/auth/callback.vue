<script lang="ts" setup>
// Where Google sends the browser back to. It is rendered in the browser only (see routeRules in nuxt.config.ts):
// on the server there is no session yet, so a server-rendered page would not match what the signed-in client shows.
definePageMeta({ layout: "auth" });

const { t } = useI18n();
const localePath = useLocalePath();
const user = useSupabaseUser();
usePageSeo({ title: () => t("auth.title"), index: false });

// the session is created from the ?code=… in the address; once it exists, go to the app
watch(user, (u) => u && navigateTo(localePath("overtime")), { immediate: true });

// no session after a few seconds (cancelled, refused or expired sign-in): back to the login page with an error
onMounted(() => {
  const failed = new URLSearchParams(window.location.search).has("error") || window.location.hash.includes("error=");
  const timer = setTimeout(() => !user.value && navigateTo({ path: localePath("login"), query: { error: "1" } }), failed ? 0 : 8000);
  onBeforeUnmount(() => clearTimeout(timer));
});
</script>

<template>
  <div class="flex flex-col items-center gap-3 text-center" role="status">
    <Icon name="lucide:loader-circle" class="size-6 animate-spin text-text-muted" aria-hidden="true" />
    <p class="text-sm text-text-muted">{{ t("auth.finishing") }}</p>
  </div>
</template>
