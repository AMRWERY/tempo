<script lang="ts" setup>
const { t } = useI18n();
usePageSeo({ title: () => t("settings.title"), description: () => t("settings.subtitle"), index: false });
</script>

<template>
  <div class="mx-auto flex w-full max-w-[720px] flex-col gap-6">
    <div>
      <h1 class="text-2xl font-bold leading-tight sm:text-[28px]">{{ t("settings.title") }}</h1>
      <p class="mt-1 text-sm text-text-muted">{{ t("settings.subtitle") }}</p>
    </div>

    <section class="enter-up rounded-card border border-border bg-surface p-5 sm:p-6" aria-labelledby="s-profile">
      <h2 id="s-profile" class="text-base font-semibold">{{ t("settings.profile") }}</h2>
      <div class="mt-5"><settings-profile-form /></div>
    </section>

    <section class="enter-up rounded-card border border-border bg-surface p-5 sm:p-6" style="animation-delay: 40ms" aria-labelledby="s-appearance">
      <h2 id="s-appearance" class="text-base font-semibold">{{ t("settings.appearance") }}</h2>
      <dl class="mt-5 flex flex-col divide-y divide-border">
        <div class="flex items-center justify-between gap-4 pb-4">
          <dt class="text-sm font-medium">{{ t("header.language") }}</dt>
          <dd><VLangSwitcher /></dd>
        </div>
        <div class="flex items-center justify-between gap-4 pt-4">
          <dt class="text-sm font-medium">{{ t("header.theme.label") }}</dt>
          <dd><VThemeSwitcher /></dd>
        </div>
      </dl>
    </section>

    <section class="enter-up rounded-card border border-border bg-surface p-5 sm:p-6" style="animation-delay: 80ms" aria-labelledby="s-password">
      <h2 id="s-password" class="text-base font-semibold">{{ t("settings.password.title") }}</h2>
      <div class="mt-5"><settings-password-form /></div>
    </section>
  </div>
</template>
