<template>
  <component
    :is="to ? NuxtLink : 'button'"
    :to="to"
    :type="to ? undefined : 'button'"
    :aria-label="label"
    :title="label"
    class="grid size-11 place-items-center lg:size-9 rounded-lg text-text-muted transition-colors duration-(--motion-fast) hover:bg-surface-muted"
    :class="danger ? 'hover:text-danger' : 'hover:text-text'"
  >
    <Icon :name="icon" class="size-4" aria-hidden="true" />
  </component>
</template>

<script lang="ts" setup>
defineProps<{ icon: string; label: string; danger?: boolean; to?: string }>();

const NuxtLink = resolveComponent("NuxtLink");
</script>