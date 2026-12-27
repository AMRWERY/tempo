<script lang="ts" setup>
definePageMeta({ layout: "auth" });

const { t } = useI18n();
const localePath = useLocalePath();
const client = useSupabaseClient();
const user = useSupabaseUser();
usePageSeo({ title: () => t("auth.title"), description: () => t("auth.subtitle") });

const loading = ref(false);
const failure = ref(false);

/** Google sends the browser back to this page; the session is created here and the watcher below moves on. */
async function signInWithGoogle() {
  loading.value = true;
  failure.value = false;
  const { error } = await client.auth.signInWithOAuth({
    provider: "google",
    options: { redirectTo: `${window.location.origin}${localePath("auth-callback")}` },
  });
  if (error) {
    failure.value = true;
    loading.value = false;
  }
  // on success the browser is already leaving for Google, so the button stays in its loading state
}

watch(user, (u) => u && navigateTo(localePath("overtime")), { immediate: true });

// Google reports a cancelled or refused sign-in in the address (?error=...)
onMounted(() => {
  if (new URLSearchParams(window.location.search).has("error") || window.location.hash.includes("error=")) failure.value = true;
});
</script>

<template>
  <div class="enter-up w-full max-w-md rounded-card border border-border bg-surface p-6 sm:p-8">
    <header class="flex flex-col items-center text-center">
      <app-logo size="size-14" />
      <h1 class="mt-5 text-2xl font-bold leading-tight sm:text-[28px]">{{ t("auth.title") }}</h1>
      <p class="mt-1 max-w-xs text-sm text-text-muted">{{ t("auth.subtitle") }}</p>
    </header>

    <div class="mt-6 flex flex-col gap-5">
      <p v-if="failure" role="alert" class="enter-up flex items-start gap-2 rounded-control border border-danger/40 bg-danger-soft px-3.5 py-3 text-sm text-danger">
        <Icon name="lucide:circle-alert" class="mt-0.5 size-4 shrink-0" aria-hidden="true" />
        {{ t("auth.error.generic") }}
      </p>

      <VButton variant="secondary" :loading="loading" class="w-full" @click="signInWithGoogle">
        <svg class="size-4" viewBox="0 0 48 48" aria-hidden="true">
          <path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.1C12.4 13.6 17.7 9.5 24 9.5z" />
          <path fill="#4285F4" d="M46.1 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.4c-.5 2.9-2.2 5.3-4.6 6.9l7.1 5.5c4.3-4 6.8-9.9 6.8-16.9z" />
          <path fill="#FBBC05" d="M10.5 28.7A14.5 14.5 0 0 1 9.5 24c0-1.6.3-3.2.8-4.7l-7.9-6.1A24 24 0 0 0 0 24c0 3.9.9 7.5 2.6 10.8l7.9-6.1z" />
          <path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.1-5.5c-2 1.4-4.9 2.3-8.8 2.3-6.3 0-11.6-4.1-13.5-9.8l-7.9 6.1C6.5 42.6 14.6 48 24 48z" />
        </svg>
        {{ t(loading ? "auth.redirecting" : "auth.google") }}
      </VButton>
    </div>
  </div>
</template>
