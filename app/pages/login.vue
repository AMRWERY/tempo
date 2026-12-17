<script lang="ts" setup>
import type { LoginFormValues } from "#shared/types";

definePageMeta({ layout: "auth" });

const { t } = useI18n();
const localePath = useLocalePath();
const client = useSupabaseClient();
const user = useSupabaseUser();
const id = useId();
useSeoMeta({ title: () => `${t("auth.title")} · Tempo` });

const { errors, defineField, handleSubmit } = useForm<LoginFormValues>({
  initialValues: { email: "", password: "" },
  validationSchema: {
    email: (v: string) => {
      const e = (v ?? "").trim();
      if (!e) return t("auth.validation.emailRequired");
      return /^\S+@\S+\.\S+$/.test(e) || t("auth.validation.emailInvalid");
    },
    password: (v: string) => !!v || t("auth.validation.passwordRequired"),
  },
});
const [email, emailAttrs] = defineField("email");
const [password, passwordAttrs] = defineField("password");

const showPassword = ref(false);
const loading = ref(false);
const failure = ref<"invalid" | "generic" | null>(null);

const submit = handleSubmit(async (v) => {
  loading.value = true;
  failure.value = null;
  try {
    const { error } = await client.auth.signInWithPassword({ email: v.email.trim(), password: v.password });
    if (error) {
      // never reveal whether the email exists
      failure.value = error.status === 400 ? "invalid" : "generic";
      return;
    }
    await until(user).toBeTruthy({ timeout: 2000, throwOnTimeout: false });
    await navigateTo(localePath("overtime"));
  } catch {
    failure.value = "generic";
  } finally {
    loading.value = false;
  }
});
</script>

<template>
  <div class="enter-up w-full max-w-md rounded-card border border-border bg-surface p-6 sm:p-8">
    <span class="grid size-11 place-items-center rounded-control bg-primary-soft text-primary">
      <Icon name="lucide:clock" class="size-5" aria-hidden="true" />
    </span>
    <h1 class="mt-5 text-[28px] font-bold leading-tight">{{ $t("auth.title") }}</h1>
    <p class="mt-1 text-sm text-text-muted">{{ $t("auth.subtitle") }}</p>

    <form class="mt-6 flex flex-col gap-5" novalidate @submit.prevent="submit">
      <p v-if="failure" role="alert" class="enter-up flex items-start gap-2 rounded-control border border-danger/40 bg-danger-soft px-3.5 py-3 text-sm text-danger">
        <Icon name="lucide:circle-alert" class="mt-0.5 size-4 shrink-0" aria-hidden="true" />
        {{ $t(failure === "invalid" ? "auth.error.invalid" : "auth.error.generic") }}
      </p>

      <VField :label="$t('auth.email')" :for="`${id}-email`" :error="errors.email" required>
        <input :id="`${id}-email`" v-model="email" v-bind="emailAttrs" type="email" inputmode="email" autocomplete="username" dir="ltr" :class="[inputClass, 'text-start']" :aria-invalid="!!errors.email" />
      </VField>

      <VField :label="$t('auth.password')" :for="`${id}-password`" :error="errors.password" required>
        <div class="relative">
          <input :id="`${id}-password`" v-model="password" v-bind="passwordAttrs" :type="showPassword ? 'text' : 'password'" autocomplete="current-password" dir="ltr" :class="[inputClass, 'pe-12 text-start']" :aria-invalid="!!errors.password" />
          <button
            type="button"
            class="absolute inset-y-0 end-1 my-auto grid size-10 place-items-center rounded-lg text-text-subtle transition-colors duration-(--motion-fast) hover:text-text"
            :aria-label="$t(showPassword ? 'auth.hide' : 'auth.show')"
            :aria-pressed="showPassword"
            @click="showPassword = !showPassword"
          >
            <Icon :name="showPassword ? 'lucide:eye-off' : 'lucide:eye'" class="size-4" aria-hidden="true" />
          </button>
        </div>
      </VField>

      <VButton type="submit" variant="primary" :loading="loading" class="w-full">
        {{ $t(loading ? "auth.signingIn" : "auth.signIn") }}
      </VButton>
    </form>
  </div>
</template>
