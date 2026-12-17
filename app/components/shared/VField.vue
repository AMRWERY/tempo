<template>
  <div class="flex flex-col gap-1.5">
    <label :for="$props.for" class="text-[13px] font-medium">
      {{ label }}
      <span v-if="required" class="text-danger" aria-hidden="true">*</span>
      <span v-if="optional" class="font-normal text-text-subtle"
        >({{ t("common.optional") }})</span
      >
    </label>
    <slot />
    <p v-if="hint && !error" class="text-xs text-text-subtle">{{ hint }}</p>
    <Transition name="msg">
      <p
        v-if="error"
        :id="`${$props.for}-error`"
        role="alert"
        class="enter-up text-xs text-danger"
      >
        {{ error }}
      </p>
    </Transition>
  </div>
</template>

<script lang="ts" setup>
const { t } = useI18n();

defineProps<{
  label: string;
  for: string;
  error?: string;
  hint?: string;
  optional?: boolean;
  required?: boolean;
}>();
</script>