<template>
  <nav :aria-label="t('nav.label')">
    <ul :class="variant === 'side' ? 'flex flex-col gap-1' : 'grid grid-cols-3'">
      <li v-for="i in items" :key="i.name">
        <nuxt-link-locale
          :to="localePath(i.name)"
          :aria-current="isActive(i.name) ? 'page' : undefined"
          :title="t(i.label)"
          class="flex items-center rounded-control text-sm font-medium transition-colors duration-(--motion-normal)"
          :class="[
            variant === 'side'
              ? 'gap-3 px-3 py-2.5 md:justify-center lg:justify-start'
              : 'flex-col gap-1 py-2 text-[11px]',
            isActive(i.name)
              ? 'bg-primary-soft text-primary'
              : 'text-text-muted hover:bg-surface-muted hover:text-text',
          ]"
        >
          <Icon :name="i.icon" class="size-[18px] shrink-0" aria-hidden="true" />
          <span :class="variant === 'side' ? 'md:sr-only lg:not-sr-only' : ''">{{ t(i.label) }}</span>
        </nuxt-link-locale>
      </li>
    </ul>
  </nav>
</template>

<script lang="ts" setup>
const { t } = useI18n();

withDefaults(defineProps<{ variant?: "side" | "bottom" }>(), { variant: "side" });

const localePath = useLocalePath();
const route = useRoute();
const baseName = useRouteBaseName();

const items = [
  { name: "overtime", icon: "lucide:clock", label: "nav.overtime" },
  { name: "leave-balances", icon: "lucide:calendar-check", label: "nav.leaveBalances" },
  { name: "transactions", icon: "lucide:arrow-left-right", label: "nav.transactions" },
] as const;

// the page itself, or one of its sub-pages (e.g. "overtime" is active on "overtime-new" and "overtime-id")
const isActive = (name: string) => {
  const current = String(baseName(route) ?? "");
  return current === name || current.startsWith(`${name}-`);
};
</script>