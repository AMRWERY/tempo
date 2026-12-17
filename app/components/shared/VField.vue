<template>
  <div class="flex flex-col gap-1.5">
    <label :for="$props.for" class="text-[13px] font-medium">
      {{ label }}
      <span v-if="required" class="text-danger" aria-hidden="true">*</span>
      <span v-if="optional" class="font-normal text-text-subtle"
        >({{ $t("common.optional") }})</span
      >
    </label>
    <slot />
    <p v-if="hint && !error" class="text-xs text-text-subtle">{{ hint }}</p>
    <Transition name="msg">
      <p
        v-if="error"
        :id="`${$props.for}-error`"
        role="alert"
        class="enter-up flex items-start gap-1.5 text-xs text-danger"
      >
        <Icon
          name="lucide:circle-alert"
          class="mt-px size-3.5 shrink-0"
          aria-hidden="true"
        />
        {{ error }}
      </p>
    </Transition>
  </div>
</template>

<script lang="ts" setup>
defineProps<{
  label: string;
  for: string;
  error?: string;
  hint?: string;
  optional?: boolean;
  required?: boolean;
}>();
</script>