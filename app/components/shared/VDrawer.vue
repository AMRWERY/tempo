<script lang="ts" setup>
const open = defineModel<boolean>({ required: true });
defineProps<{ label: string }>();


// Keep the content mounted until the exit animation has finished, so nothing blanks out mid-close.
const shown = ref(false);
let hideTimer: ReturnType<typeof setTimeout> | undefined;
watch(
  open,
  (v) => {
    clearTimeout(hideTimer);
    if (v) shown.value = true;
    else hideTimer = setTimeout(() => (shown.value = false), 260);
  },
  { immediate: true },
);

const el = ref<HTMLDialogElement>();
watch(
  [open, el],
  ([isOpen]) => {
    const d = el.value;
    if (!d) return;
    if (isOpen && !d.open) d.showModal();
    if (!isOpen && d.open) d.close();
  },
  { flush: "post" },
);
const onClick = (e: MouseEvent) => {
  if (e.target === el.value) open.value = false;
};
</script>

<template>
  <dialog ref="el" class="tp-drawer" :aria-label="label" @close="open = false" @click="onClick">
    <div class="flex h-full max-h-[inherit] flex-col">
      <slot v-if="shown" />
    </div>
  </dialog>
</template>
