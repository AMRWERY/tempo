<script lang="ts" setup>
/** App-wide toast stack. Push messages with useToast(); mounted once per layout. */

const { t } = useI18n();

const { toasts, dismiss } = useToast();

const styles = {
  success: { icon: "lucide:circle-check", tone: "text-positive", bar: "bg-positive" },
  error: { icon: "lucide:circle-alert", tone: "text-danger", bar: "bg-danger" },
} as const;
</script>

<template>
  <div
    class="pointer-events-none fixed inset-x-4 bottom-[calc(9rem+env(safe-area-inset-bottom))] z-[60] flex flex-col items-center gap-2 lg:inset-x-6 lg:bottom-6 lg:items-end"
    aria-live="polite"
  >
    <TransitionGroup name="v-toast">
      <div
        v-for="toast in toasts"
        :key="toast.id"
        :role="toast.kind === 'error' ? 'alert' : 'status'"
        class="pointer-events-auto relative flex w-full max-w-sm items-center gap-3 overflow-hidden rounded-control border border-border bg-surface-raised px-4 py-3 text-sm shadow-[var(--shadow-pop)] backdrop-blur-xl"
      >
        <span class="grid size-8 shrink-0 place-items-center rounded-full bg-surface-muted" :class="styles[toast.kind].tone">
          <Icon :name="styles[toast.kind].icon" class="size-5" aria-hidden="true" />
        </span>
        <span class="flex-1 font-medium">{{ toast.message }}</span>
        <button
          type="button"
          class="rounded-md p-1 text-text-subtle transition-colors hover:bg-surface-muted hover:text-text"
          :aria-label="t('common.close')"
          @click="dismiss(toast.id)"
        >
          <Icon name="lucide:x" class="size-4" aria-hidden="true" />
        </button>
        <span class="v-toast-bar absolute inset-x-0 bottom-0 h-0.5 origin-[left_center] rtl:origin-[right_center]" :class="styles[toast.kind].bar" aria-hidden="true" />
      </div>
    </TransitionGroup>
  </div>
</template>

<style>
.v-toast-enter-active,
.v-toast-leave-active {
  transition:
    opacity var(--motion-smooth) var(--ease-standard),
    transform var(--motion-smooth) var(--ease-standard);
}
.v-toast-leave-active { position: absolute; }
.v-toast-enter-from { opacity: 0; transform: translateY(12px) scale(0.96); }
.v-toast-leave-to { opacity: 0; transform: translateX(16px) scale(0.96); }
.v-toast-move { transition: transform var(--motion-smooth) var(--ease-standard); }

.v-toast-bar { animation: v-toast-timer 4s linear forwards; }
@keyframes v-toast-timer { from { transform: scaleX(1); } to { transform: scaleX(0); } }
@media (prefers-reduced-motion: reduce) { .v-toast-bar { animation: none; } }
</style>
