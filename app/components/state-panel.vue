<template>
  <div
    class="enter-up grid place-items-center rounded-card border border-dashed border-border bg-surface px-6 py-12 text-center"
    :role="tone === 'danger' ? 'alert' : undefined"
  >
    <span
      class="grid size-12 place-items-center rounded-full"
      :class="
        tone === 'danger'
          ? 'bg-danger-soft text-danger'
          : 'bg-surface-muted text-text-subtle'
      "
    >
      <Icon :name="icon" class="size-6" aria-hidden="true" />
    </span>
    <p class="mt-4 font-semibold">{{ title }}</p>
    <p v-if="body" class="mt-1 max-w-sm text-sm text-text-muted">{{ body }}</p>
    <div v-if="$slots.default" class="mt-5 flex flex-wrap justify-center gap-3">
      <slot />
    </div>
  </div>
</template>

<script lang="ts" setup>
defineProps<{
  icon: string;
  title: string;
  body?: string;
  tone?: "neutral" | "danger";
}>();
</script>