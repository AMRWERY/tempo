<template>
  <div class="flex min-h-dvh">
    <aside class="sticky top-0 hidden h-dvh w-20 shrink-0 flex-col gap-6 border-e border-border bg-surface p-4 backdrop-blur-xl md:flex lg:w-60">
      <div class="flex h-9 items-center md:justify-center lg:justify-start"><brand-mark /></div>
      <navbar />
      <div class="mt-auto flex flex-col gap-1 border-t border-border pt-4">
        <nuxt-link-locale
          :to="localePath('settings')"
          :aria-current="onSettings ? 'page' : undefined"
          :title="t('nav.settings')"
          class="flex items-center gap-3 rounded-control px-3 py-2 text-sm font-medium transition-colors duration-(--motion-normal) md:justify-center lg:justify-start"
          :class="onSettings ? 'bg-primary-soft text-primary' : 'text-text-muted hover:bg-surface-muted hover:text-text'"
        >
          <user-avatar :src="profile.profile.avatarUrl" :name="profile.displayName" size="size-7 text-xs" />
          <span class="min-w-0 md:sr-only lg:not-sr-only">
            <span class="block truncate">{{ profile.displayName }}</span>
            <span class="numeric block truncate text-xs font-normal text-text-subtle">
              <template v-if="mounted">{{ fmt.time(now) }} · {{ fmt.dayShort(now) }}</template>
              <template v-else>&nbsp;</template>
            </span>
          </span>
        </nuxt-link-locale>
        <button
          type="button"
          :title="t('nav.logout')"
          class="flex items-center gap-3 rounded-control px-3 py-2.5 text-sm font-medium text-text-muted transition-colors duration-(--motion-normal) hover:bg-danger-soft hover:text-danger md:justify-center lg:justify-start"
          @click="logout"
        >
          <Icon name="lucide:log-out" class="size-[18px] shrink-0 rtl:rotate-180" aria-hidden="true" />
          <span class="md:sr-only lg:not-sr-only">{{ t("nav.logout") }}</span>
        </button>
      </div>
    </aside>

    <div class="flex min-w-0 flex-1 flex-col">
      <header class="sticky top-0 z-30 flex h-14 items-center justify-between gap-3 border-b border-border bg-bg/60 px-4 backdrop-blur-xl md:hidden">
        <brand-mark />
        <div class="flex items-center gap-1">
          <nuxt-link-locale :to="localePath('settings')" :aria-label="t('nav.settings')" :aria-current="onSettings ? 'page' : undefined" class="grid size-11 place-items-center rounded-lg" :class="onSettings ? 'text-primary' : 'text-text-muted'">
            <user-avatar :src="profile.profile.avatarUrl" :name="profile.displayName" size="size-8 text-xs" />
          </nuxt-link-locale>
          <VIconButton icon="lucide:log-out" :label="t('nav.logout')" class="rtl:[&_svg]:rotate-180" @click="logout" />
        </div>
      </header>

      <main class="mx-auto w-full max-w-[1280px] flex-1 px-4 py-6 pb-28 md:px-6 md:pb-8 lg:px-8 lg:py-8">
        <slot />
      </main>
    </div>

    <div class="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-surface px-2 backdrop-blur-xl pb-[env(safe-area-inset-bottom)] md:hidden">
      <navbar variant="bottom" />
    </div>
    <VToast />
  </div>
</template>

<script lang="ts" setup>
const { t } = useI18n();

const profile = useProfileStore();
const fmt = useFormat();
const mounted = useMounted();
const now = useNow({ scheduler: (cb) => useIntervalFn(cb, 15_000) }); // current time and date, refreshed while the page is open
const route = useRoute();
const baseName = useRouteBaseName();
const onSettings = computed(() => baseName(route) === "settings");
const client = useSupabaseClient();
const localePath = useLocalePath();

const { ensure, reset } = useBootstrap();

// Load the signed-in user's data once (during SSR when possible); screens show skeletons until it is there.
if (import.meta.server) await ensure();
else void ensure();

async function logout() {
  await client.auth.signOut();
  profile.reset();
  reset(); // never leave one user's data in memory for the next sign-in
  await navigateTo(localePath("login"));
}
</script>
