<template>
  <component
    :is="to ? NuxtLink : 'button'"
    :to="to"
    :type="to ? undefined : 'button'"
    :aria-label="label"
    :title="label"
    class="fixed end-4 z-20 grid size-14 place-items-center rounded-full bg-primary text-on-primary shadow-[0_12px_28px_-8px_var(--color-primary)] transition-[background-color,transform] duration-(--motion-normal) ease-(--ease-standard) bottom-[calc(4.75rem+env(safe-area-inset-bottom))] hover:bg-primary-hover active:scale-95 lg:hidden"
  >
    <Icon :name="icon ?? 'lucide:plus'" class="size-6" aria-hidden="true" />
  </component>
</template>

<script lang="ts" setup>
/** Mobile-only floating "add" button, sits above the bottom navigation. Desktop keeps the regular button. */
defineProps<{ label: string; to?: string; icon?: string }>();

const NuxtLink = resolveComponent("NuxtLink");
</script>