<template>
  <span>{{ format(Math.round(shown * 1000) / 1000) }}</span>
</template>

<script lang="ts" setup>
/** Brief count-up/down when a balance changes. Instant for reduced-motion users. */
const props = defineProps<{ value: number; format: (n: number) => string }>();

const reduced = usePreferredReducedMotion();

const shown = useTransition(toRef(props, "value"), {
  duration: 400,
  transition: [0.2, 0, 0, 1],
  disabled: computed(() => reduced.value === "reduce"),
});
</script>