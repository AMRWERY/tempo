<template>
  <div class="flex flex-col gap-6">
    <avatar-picker
      :src="profile.profile.avatarUrl"
      :name="profile.displayName"
      :label="$t('settings.avatar.change')"
      :remove-label="$t('settings.avatar.remove')"
      :hint="$t('settings.avatar.hint')"
      :busy="busy"
      :removable="!!profile.profile.avatarUrl"
      @pick="onPick"
      @remove="onRemove"
    >
      <p v-if="problem" role="alert" class="enter-up mt-2 text-xs text-danger">
        {{ $t(`settings.avatar.problem.${problem}`) }}
      </p>
    </avatar-picker>

    <form class="flex flex-col gap-5" novalidate @submit.prevent="save">
      <VField
        :label="$t('settings.name')"
        :for="`${id}-name`"
        :error="errors.name"
        required
      >
        <input
          :id="`${id}-name`"
          v-model="name"
          v-bind="nameAttrs"
          type="text"
          maxlength="60"
          autocomplete="name"
          :class="inputClass"
          :aria-invalid="!!errors.name"
        />
      </VField>
      <VField
        :label="$t('auth.email')"
        :for="`${id}-email`"
        :hint="$t('settings.emailHint')"
      >
        <input
          :id="`${id}-email`"
          :value="profile.email"
          type="email"
          dir="ltr"
          disabled
          :class="[inputClass, 'text-start disabled:opacity-60']"
        />
      </VField>
      <div class="flex sm:justify-end">
        <VButton
          type="submit"
          variant="primary"
          class="w-full sm:w-auto"
          :loading="saving"
          :disabled="!meta.dirty"
          >{{ $t("settings.saveProfile") }}</VButton
        >
      </div>
    </form>
  </div>
</template>

<script lang="ts" setup>
import type { AvatarProblem, ProfileFormValues } from "~/types";

const { t } = useI18n();
const profile = useProfileStore();
const toast = useToast();
const id = useId();

const { errors, defineField, handleSubmit, meta } = useForm<ProfileFormValues>({
  initialValues: { name: profile.profile.name },
  validationSchema: {
    name: (v: string) => {
      const n = (v ?? "").trim();
      if (!n) return t("settings.validation.nameRequired");
      return n.length <= 50 || t("settings.validation.nameLong");
    },
  },
});
const [name, nameAttrs] = defineField("name");

const saving = ref(false);
const save = handleSubmit(async (v) => {
  saving.value = true;
  try {
    await profile.updateName(v.name);
    toast.success(t("settings.toast.nameSaved"));
  } catch {
    toast.error(t("common.error"));
  } finally {
    saving.value = false;
  }
});

// ---- avatar
const busy = ref(false);
const problem = ref<AvatarProblem | null>(null);
const MAX = 5 * 1024 * 1024; // the picture is downscaled before upload; this only bounds what we try to read

async function onPick(file: File) {
  problem.value = null;
  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type))
    return void (problem.value = "type");
  if (file.size > MAX) return void (problem.value = "size");
  busy.value = true;
  try {
    await profile.uploadAvatar(file);
    toast.success(t("settings.toast.avatarSaved"));
  } catch {
    problem.value = "read";
  } finally {
    busy.value = false;
  }
}

async function onRemove() {
  busy.value = true;
  problem.value = null;
  try {
    await profile.removeAvatar();
    toast.success(t("settings.toast.avatarRemoved"));
  } catch {
    toast.error(t("common.error"));
  } finally {
    busy.value = false;
  }
}
</script>