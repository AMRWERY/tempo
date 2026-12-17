<template>
  <img
    src="/svg/tempo-icon.svg"
    alt=""
    aria-hidden="true"
    class="shrink-0"
    :class="size ?? 'size-9'"
    draggable="false"
  />
</template>

<script lang="ts" setup>
/** The Tempo mark (public/svg/tempo-icon.svg). Decorative: the wordmark or page title names the app. */
defineProps<{ size?: string }>();
</script>