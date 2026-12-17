<template>
  <div class="flex flex-col gap-1.5">
    <label :for="id" class="text-[13px] font-medium text-info">{{
      label
    }}</label>
    <div class="relative">
      <select
        :id="id"
        v-model="model"
        :disabled="disabled"
        class="h-12 w-full appearance-none rounded-control border border-border bg-surface-muted ps-3 pe-9 text-base lg:h-11 lg:text-sm text-text transition-colors duration-(--motion-normal) focus-visible:border-focus disabled:cursor-not-allowed disabled:opacity-50"
      >
        <option v-for="o in options" :key="o.value" :value="o.value">
          {{ o.label }}
        </option>
      </select>
      <Icon
        name="lucide:chevron-down"
        class="pointer-events-none absolute inset-y-0 end-3 my-auto size-4 text-text-subtle"
        aria-hidden="true"
      />
    </div>
  </div>
</template>

<script lang="ts" setup>
const model = defineModel<string>({ required: true });

defineProps<{
  label: string;
  options: { value: string; label: string }[];
  disabled?: boolean;
}>();

const id = useId();
</script>