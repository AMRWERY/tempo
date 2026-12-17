<template>
  <div class="flex items-center gap-4">
    <div class="relative size-24 shrink-0">
      <button
        type="button"
        class="group relative block size-24 rounded-full transition-transform duration-(--motion-normal) ease-(--ease-standard) disabled:cursor-progress disabled:opacity-60 [@media(hover:hover)]:hover:scale-[1.04] active:scale-[0.97]"
        :disabled="busy"
        :aria-label="label"
        @click="input?.click()"
      >
        <user-avatar
          :src="src"
          :name="name"
          size="size-24 text-3xl ring-2 ring-primary ring-offset-[3px] ring-offset-bg"
        />
        <span
          class="absolute bottom-0 end-0 grid size-8 place-items-center rounded-full border-[3px] border-bg bg-primary text-on-primary transition-colors duration-(--motion-normal) group-hover:bg-primary-hover"
          aria-hidden="true"
        >
          <Icon
            :name="busy ? 'lucide:loader-circle' : 'lucide:camera'"
            class="size-[15px]"
            :class="{ 'animate-spin': busy }"
          />
        </span>
      </button>

      <!-- sibling of the picture button (a button can't sit inside another): removes the picture -->
      <button
        v-if="removable"
        type="button"
        class="absolute end-0 top-0 z-10 grid size-7 place-items-center rounded-full border border-info/40 bg-info/15 text-info shadow-sm transition-[background-color,color,transform] duration-(--motion-normal) active:scale-90 disabled:opacity-60 [@media(hover:hover)]:hover:bg-info [@media(hover:hover)]:hover:text-on-primary"
        :disabled="busy"
        :aria-label="removeLabel"
        :title="removeLabel"
        @click="emit('remove')"
      >
        <Icon name="lucide:x" class="size-3.5" aria-hidden="true" />
      </button>
    </div>

    <div class="min-w-0">
      <button
        type="button"
        class="-ms-2 rounded-lg px-2 py-1 font-semibold text-primary transition-colors duration-(--motion-fast) hover:bg-primary-soft disabled:opacity-60"
        :disabled="busy"
        :aria-busy="busy"
        @click="input?.click()"
      >
        {{ label }}
      </button>
      <p v-if="hint" class="mt-0.5 text-xs text-text-muted">{{ hint }}</p>
      <slot />
    </div>

    <input
      ref="input"
      type="file"
      accept="image/jpeg,image/png,image/webp"
      class="sr-only"
      tabindex="-1"
      aria-hidden="true"
      @change="onChange"
    />
  </div>
</template>

<script lang="ts" setup>
/**
 * Round picture that is itself the button (camera badge in the corner), a small × to remove it,
 * and a text button + hint beside it. Emits the chosen File; validation and upload belong to the caller.
 */
defineProps<{
  src?: string | null;
  name: string;
  label: string;
  removeLabel: string;
  hint?: string;
  busy?: boolean;
  removable?: boolean;
}>();
const emit = defineEmits<{ pick: [file: File]; remove: [] }>();

const input = ref<HTMLInputElement>();
function onChange() {
  const file = input.value?.files?.[0];
  if (file) emit("pick", file);
  if (input.value) input.value.value = ""; // choosing the same file again must still fire
}
</script>