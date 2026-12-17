<template>
  <div
    class="pointer-events-none fixed inset-x-4 bottom-20 z-50 flex flex-col items-center gap-2 md:bottom-6 md:items-end md:inset-x-6"
    aria-live="polite"
  >
    <TransitionGroup name="toast">
      <div
        v-for="t in toasts"
        :key="t.id"
        role="status"
        class="pointer-events-auto flex w-full max-w-sm items-center gap-3 rounded-control border border-border bg-surface-raised px-4 py-3 text-sm shadow-[var(--shadow-pop)] backdrop-blur-xl"
      >
        <Icon
          :name="
            t.kind === 'success' ? 'lucide:circle-check' : 'lucide:circle-alert'
          "
          class="size-5 shrink-0"
          :class="t.kind === 'success' ? 'text-positive' : 'text-danger'"
          aria-hidden="true"
        />
        <span class="flex-1">{{ t.message }}</span>
        <button
          type="button"
          class="text-text-subtle hover:text-text"
          :aria-label="$t('common.close')"
          @click="dismiss(t.id)"
        >
          <Icon name="lucide:x" class="size-4" aria-hidden="true" />
        </button>
      </div>
    </TransitionGroup>
  </div>
</template>

<script lang="ts" setup>
const { toasts, dismiss } = useToast();
</script>

<style>
.toast-enter-active,
.toast-leave-active {
  transition:
    opacity var(--motion-smooth) var(--ease-standard),
    transform var(--motion-smooth) var(--ease-standard);
}

.toast-enter-from,
.toast-leave-to {
  opacity: 0;
  transform: translateY(8px);
}

.msg-enter-active {
  transition: opacity var(--motion-normal);
}

.msg-enter-from {
  opacity: 0;
}
</style>