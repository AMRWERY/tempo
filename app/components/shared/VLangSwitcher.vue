<script lang="ts" setup>
const { t, locale, setLocale } = useI18n();

// Short, recognisable labels: Latin "En" and Arabic "ع"
const items = [
  { code: "en", short: "En", name: "English" },
  { code: "ar", short: "ع", name: "العربية" },
] as const;

function choose(code: "en" | "ar") {
  if (code === locale.value) return;
  withViewTransition(() => setLocale(code), "locale");
}
</script>

<template>
  <div role="group" :aria-label="t('header.language')" class="flex rounded-control border border-border bg-surface p-0.5">
    <button
      v-for="l in items"
      :key="l.code"
      type="button"
      :aria-pressed="locale === l.code"
      :aria-label="l.name"
      :title="l.name"
      :lang="l.code"
      class="min-w-10 rounded-[9px] px-2.5 py-2.5 text-sm md:min-w-9 md:py-1.5 md:text-xs font-semibold transition-colors duration-(--motion-fast)"
      :class="locale === l.code ? 'bg-surface-muted text-text' : 'text-text-subtle hover:text-text'"
      @click="choose(l.code)"
    >
      {{ l.short }}
    </button>
  </div>
</template>
