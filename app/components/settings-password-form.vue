<template>
  <form class="flex flex-col gap-5" novalidate @submit.prevent="submit">
    <VField
      :label="$t('settings.password.current')"
      :for="`${id}-current`"
      :error="errors.current"
      required
    >
      <password-input
        :id="`${id}-current`"
        v-model="current"
        v-bind="currentAttrs"
        autocomplete="current-password"
        :invalid="!!errors.current"
      />
    </VField>
    <VField
      :label="$t('settings.password.new')"
      :for="`${id}-next`"
      :error="errors.next"
      :hint="$t('settings.password.hint')"
      required
    >
      <password-input
        :id="`${id}-next`"
        v-model="next"
        v-bind="nextAttrs"
        autocomplete="new-password"
        :invalid="!!errors.next"
      />
    </VField>
    <VField
      :label="$t('settings.password.confirm')"
      :for="`${id}-confirm`"
      :error="errors.confirm"
      required
    >
      <password-input
        :id="`${id}-confirm`"
        v-model="confirm"
        v-bind="confirmAttrs"
        autocomplete="new-password"
        :invalid="!!errors.confirm"
      />
    </VField>
    <div class="flex sm:justify-end">
      <VButton
        type="submit"
        variant="primary"
        class="w-full sm:w-auto"
        :loading="saving"
        >{{ $t("settings.password.save") }}</VButton
      >
    </div>
  </form>
</template>

<script lang="ts" setup>
import type { PasswordFormValues } from "~/types";

const { t } = useI18n();
const profile = useProfileStore();
const toast = useToast();
const id = useId();

const { errors, defineField, handleSubmit, resetForm, setFieldError } =
  useForm<PasswordFormValues>({
    initialValues: { current: "", next: "", confirm: "" },
    validationSchema: {
      current: (v: string) => !!v || t("settings.validation.currentRequired"),
      next: (v: string, ctx: any) => {
        if (!v) return t("settings.validation.newRequired");
        if (v.length < 8) return t("settings.validation.newShort");
        return v !== ctx.form.current || t("settings.validation.newSame");
      },
      confirm: (v: string, ctx: any) =>
        v === ctx.form.next || t("settings.validation.confirmMismatch"),
    },
  });
const [current, currentAttrs] = defineField("current");
const [next, nextAttrs] = defineField("next");
const [confirm, confirmAttrs] = defineField("confirm");

const saving = ref(false);
const submit = handleSubmit(async (v) => {
  saving.value = true;
  try {
    const ok = await profile.changePassword(v.current, v.next);
    if (!ok)
      return setFieldError("current", t("settings.validation.currentWrong"));
    toast.success(t("settings.toast.passwordSaved"));
    resetForm();
  } catch {
    toast.error(t("common.error"));
  } finally {
    saving.value = false;
  }
});
</script>