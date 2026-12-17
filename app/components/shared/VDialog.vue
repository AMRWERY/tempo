<template>
  <dialog
    ref="el"
    class="tp-dialog"
    :aria-labelledby="titleId"
    @close="open = false"
    @click="onClick"
  >
    <div class="flex max-h-[inherit] flex-col">
      <header
        class="flex items-start justify-between gap-4 border-b border-border px-6 py-4"
      >
        <div class="flex min-w-0 items-center gap-3">
          <span
            v-if="icon"
            class="grid size-10 shrink-0 place-items-center rounded-control"
            :class="tones[tone ?? 'primary']"
          >
            <Icon :name="icon" class="size-5" aria-hidden="true" />
          </span>
          <div class="min-w-0">
            <h2 :id="titleId" class="text-lg font-semibold">{{ title }}</h2>
            <p v-if="description" class="mt-0.5 text-sm text-text-muted">
              {{ description }}
            </p>
          </div>
        </div>
        <VIconButton
          icon="lucide:x"
          :label="t('common.close')"
          @click="open = false"
        />
      </header>
      <div class="overflow-y-auto px-6 py-5">
        <slot v-if="shown" />
      </div>
    </div>
  </dialog>
</template>

<script lang="ts" setup>
const { t } = useI18n();

const open = defineModel<boolean>({ required: true });

defineProps<{
  title: string;
  description?: string;
  icon?: string;
  tone?: "primary" | "positive" | "danger" | "warning";
}>();

const tones = {
  primary: "bg-primary-soft text-primary",
  positive: "bg-positive-soft text-positive",
  danger: "bg-danger-soft text-danger",
  warning: "bg-warning-soft text-warning",
};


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
const titleId = useId();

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

// Backdrop click closes (the dialog element itself is the click target only on the backdrop).
const onClick = (e: MouseEvent) => {
  if (e.target === el.value) open.value = false;
};
</script>