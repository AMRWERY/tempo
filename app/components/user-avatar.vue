<template>
  <span
    class="grid shrink-0 place-items-center overflow-hidden rounded-full bg-primary-soft font-semibold text-primary"
    :class="size ?? 'size-9 text-sm'"
    aria-hidden="true"
  >
    <img
      v-if="src && !failed"
      :src="src"
      alt=""
      class="size-full object-cover"
      @error="failed = true"
    />
    <span v-else>{{ initials }}</span>
  </span>
</template>

<script lang="ts" setup>
const props = defineProps<{
  src?: string | null;
  name: string;
  size?: string;
}>();

const failed = ref(false);

watch(
  () => props.src,
  () => (failed.value = false),
);

const initials = computed(() => (props.name.trim()[0] ?? "?").toUpperCase());
</script>