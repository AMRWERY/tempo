<template>
  <NuxtLink
    :to="useLocalePath()('overtime')"
    class="flex items-center gap-3 rounded-control"
  >
    <app-logo />
    <span class="text-base font-bold tracking-tight max-[360px]:sr-only md:sr-only lg:not-sr-only"
      >Tempo</span
    >
  </NuxtLink>
</template>

<script lang="ts" setup>

</script>