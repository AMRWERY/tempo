<template>
  <NuxtLink
    :to="useLocalePath()('overtime')"
    class="flex items-center gap-3 rounded-control"
  >
    <span
      class="grid size-9 place-items-center rounded-control bg-primary-soft text-primary"
    >
      <Icon name="lucide:clock" class="size-[18px]" aria-hidden="true" />
    </span>
    <span class="text-base font-bold tracking-tight max-[360px]:sr-only md:sr-only lg:not-sr-only"
      >Tempo</span
    >
  </NuxtLink>
</template>

<script lang="ts" setup>

</script>