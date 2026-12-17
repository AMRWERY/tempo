<template>
  <div class="mx-auto flex w-full max-w-[720px] flex-col gap-6">
    <div
      class="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between"
    >
      <div>
        <nuxt-link-locale
          :to="localePath('overtime')"
          class="inline-flex items-center gap-1.5 text-xs text-info hover:underline"
        >
          <Icon
            name="lucide:arrow-left"
            class="size-3.5 rtl:rotate-180"
            aria-hidden="true"
          />
          {{ t("overtime.form.backTo") }}
        </nuxt-link-locale>
        <h1 class="mt-2 text-2xl font-bold leading-tight sm:text-[28px]">{{ title }}</h1>
        <p class="mt-1 text-sm text-text-muted">{{ subtitle }}</p>
      </div>
      <div
        class="enter-up shrink-0 rounded-card border border-border bg-surface px-4 py-3"
      >
        <p class="text-xs text-text-muted">{{ t("overtime.available") }}</p>
        <div class="mt-1 flex items-center justify-between gap-4">
          <p class="numeric text-2xl font-bold text-positive">
            {{ fmt.duration(Math.round(balanceShown)) }}
          </p>
          <span
            class="inline-flex items-center gap-1 rounded-full bg-positive-soft px-2.5 py-1 text-xs font-semibold text-positive"
          >
            <Icon name="lucide:plus" class="size-3" aria-hidden="true" />{{
              t("overtime.earned")
            }}
          </span>
        </div>
      </div>
    </div>
    <section class="rounded-card border border-border bg-surface p-5 sm:p-6">
      <slot />
    </section>
  </div>
</template>

<script lang="ts" setup>
const { t } = useI18n();

defineProps<{ title: string; subtitle: string }>();

const localePath = useLocalePath();

const ledger = useLedgerStore();

const fmt = useFormat();
const balanceShown = useAnimatedNumber(() => ledger.overtimeBalance);
</script>