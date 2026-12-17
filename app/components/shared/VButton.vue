<template>
  <component
    :is="to ? NuxtLink : 'button'"
    :to="to"
    :type="to ? undefined : type"
    :disabled="to ? undefined : disabled || loading"
    :aria-busy="loading || undefined"
    class="inline-flex min-h-12 items-center lg:min-h-11 justify-center gap-2 rounded-control px-4 text-sm font-semibold transition-[background-color,transform,filter] duration-(--motion-normal) ease-(--ease-standard) active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
    :class="styles[props.variant]"
  >
    <Icon
      v-if="loading"
      name="lucide:loader-circle"
      class="animate-spin"
      aria-hidden="true"
    />
    <slot />
  </component>
</template>

<script lang="ts" setup>
const props = withDefaults(
  defineProps<{
    variant?: "primary" | "secondary" | "ghost" | "danger";
    type?: "button" | "submit";
    to?: string;
    loading?: boolean;
    disabled?: boolean;
  }>(),
  { variant: "secondary", type: "button" },
);

const NuxtLink = resolveComponent("NuxtLink");

const styles = {
  primary:
    "bg-primary text-on-primary shadow-[0_8px_20px_-8px_var(--color-primary)] hover:bg-primary-hover hover:shadow-[0_10px_24px_-8px_var(--color-primary)]",
  secondary: "bg-surface text-text border border-border shadow-sm hover:bg-surface-muted",
  ghost: "text-text-muted hover:bg-surface-muted hover:text-text",
  danger: "bg-danger text-on-primary hover:brightness-110",
};
</script>