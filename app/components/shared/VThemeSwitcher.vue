<template>
  <div
    role="group"
    :aria-label="t('header.theme.label')"
    class="flex rounded-control border border-border bg-surface p-0.5"
  >
    <button
      v-for="o in options"
      :key="o.value"
      type="button"
      :aria-pressed="mode === o.value"
      :title="t(o.label)"
      class="flex items-center gap-1.5 rounded-[9px] px-3 py-2.5 text-xs md:px-2.5 md:py-1.5 font-semibold transition-colors duration-(--motion-fast)"
      :class="
        mode === o.value
          ? 'bg-surface-muted text-text'
          : 'text-text-subtle hover:text-text'
      "
      @click="choose(o.value)"
    >
      <Icon :name="o.icon" class="size-3.5" aria-hidden="true" />
      <span class="max-sm:sr-only">{{ t(o.label) }}</span>
    </button>
  </div>
</template>

<script lang="ts" setup>
const { t } = useI18n();

const mode = useColorMode({
  attribute: "data-theme",
  storageKey: "tempo-theme",
  initialValue: "dark",
  modes: { dark: "dark", light: "light" },
});

const options = [
  { value: "dark", icon: "lucide:moon", label: "header.theme.dark" },
  { value: "light", icon: "lucide:sun", label: "header.theme.light" },
] as const;

// older saved preference "auto" -> resolve to a concrete theme
watchEffect(() => {
  if (mode.store.value === "auto") mode.store.value = mode.system.value;
});

onMounted(trackPointer);

function choose(v: string) {
  if (v === mode.value) return;
  withViewTransition(() => (mode.value = v as typeof mode.value), "theme");
}
</script>