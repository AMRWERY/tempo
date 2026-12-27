<script lang="ts" setup>
const { t } = useI18n();
const localePath = useLocalePath();
const fmt = useFormat();
const toast = useToast();
usePageSeo({ title: () => t("hubstaff.title"), index: false });

const hs = useHubstaff();
const status = await useAsyncData("hubstaff-status", () => hs.loadStatus());
const connected = hs.connected;
const days = computed(() => hs.days.value?.filter((d) => inWorkPeriod(d.date, todayISO())) ?? null);
const loading = hs.loading;
const busy = ref(false);
const load = () => hs.load();
const errorKey = hs.errorKey;

const token = ref("");

async function connect() {
  if (token.value.trim().length < 20) return toast.error(t("hubstaff.error.token"));
  busy.value = true;
  try {
    await $fetch("/api/hubstaff/token", { method: "PUT", body: { token: token.value.trim() } });
    token.value = "";
    hs.days.value = null;
    await hs.loadStatus();
    toast.success(t("hubstaff.toast.connected"));
  } catch (e) {
    toast.error(t(errorKey(e)));
  } finally {
    busy.value = false;
  }
}

async function disconnect() {
  busy.value = true;
  try {
    await $fetch("/api/hubstaff/token", { method: "DELETE" });
    hs.days.value = null;
    await hs.loadStatus();
  } catch (e) {
    toast.error(t(errorKey(e)));
  } finally {
    busy.value = false;
  }
}

const today = todayISO();
</script>

<template>
  <div class="mx-auto flex w-full max-w-[720px] flex-col gap-6">
    <div>
      <nuxt-link-locale :to="localePath('overtime')" class="inline-flex items-center gap-1.5 text-xs text-info hover:underline">
        <Icon name="lucide:arrow-left" class="size-3.5 rtl:rotate-180" aria-hidden="true" />
        {{ t("overtime.form.backTo") }}
      </nuxt-link-locale>
      <h1 class="mt-2 text-2xl font-bold leading-tight sm:text-[28px]">{{ t("hubstaff.title") }}</h1>
      <p class="mt-1 text-sm text-text-muted">{{ t("hubstaff.subtitle") }}</p>
    </div>

    <!-- connect -->
    <section v-if="!connected" class="flex flex-col gap-3 rounded-card border border-border bg-surface p-5">
      <h2 class="text-base font-semibold">{{ t("hubstaff.connect.title") }}</h2>
      <p class="text-sm text-text-muted">{{ t("hubstaff.connect.body") }}</p>
      <label for="hs-token" class="text-[13px] font-medium">{{ t("hubstaff.connect.label") }}</label>
      <VPasswordInput id="hs-token" v-model="token" autocomplete="off" />
      <div>
        <VButton variant="primary" :loading="busy" @click="connect">{{ t("hubstaff.connect.action") }}</VButton>
      </div>
    </section>

    <!-- sync -->
    <section v-else class="flex flex-col gap-4 rounded-card border border-border bg-surface p-5">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 class="text-base font-semibold">{{ t("hubstaff.sync.title", { month: fmt.period(today) }) }}</h2>
          <p class="mt-1 text-xs text-text-subtle">{{ t("hubstaff.sync.note", { daily: fmt.duration(WORK.dailyMinutes) }) }}</p>
        </div>
        <VButton variant="primary" :loading="loading" @click="load">
          <Icon name="lucide:refresh-cw" aria-hidden="true" />
          {{ t("hubstaff.sync.fetch") }}
        </VButton>
      </div>

      <template v-if="days">
        <p v-if="!days.length" class="text-sm text-text-muted">{{ t("hubstaff.sync.empty") }}</p>
        <ul v-else class="divide-y divide-border rounded-control border border-border">
          <li v-for="d in days" :key="d.date" class="flex items-center justify-between gap-3 px-4 py-2.5 text-sm">
            <span class="font-medium">{{ fmt.date(d.date) }}</span>
            <span class="text-text-muted">{{ t("hubstaff.sync.worked", { time: fmt.duration(d.worked) }) }}</span>
            <span class="numeric min-w-24 text-end font-semibold" :class="d.overtime > 0 ? 'text-positive' : 'text-text-subtle'">
              <template v-if="d.overtime > 0">+{{ fmt.duration(d.overtime) }}</template>
              <template v-else>{{ t("hubstaff.sync.none") }}</template>
            </span>
          </li>
        </ul>
      </template>

      <button type="button" class="self-start text-xs text-text-subtle hover:text-danger hover:underline" :disabled="busy" @click="disconnect">
        {{ t("hubstaff.disconnect") }}
      </button>
    </section>
  </div>
</template>
