<script setup lang="ts">
import type { AvatarProblem, ProfileFormValues } from "#shared/types";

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
const input = ref<HTMLInputElement>();
const busy = ref(false);
const problem = ref<AvatarProblem | null>(null);
const MAX = 5 * 1024 * 1024; // the picture is downscaled before upload; this only bounds what we try to read

async function onPick(e: Event) {
  const file = (e.target as HTMLInputElement).files?.[0];
  (e.target as HTMLInputElement).value = "";
  if (!file) return;
  problem.value = null;
  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) return void (problem.value = "type");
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

<template>
  <div class="flex flex-col gap-6">
    <div class="flex items-center gap-4">
      <user-avatar :src="profile.profile.avatarUrl" :name="profile.displayName" size="size-20 text-2xl" />
      <div class="flex flex-col gap-2">
        <div class="flex flex-wrap gap-2">
          <VButton :loading="busy" @click="input?.click()">
            <Icon name="lucide:image-up" aria-hidden="true" />{{ $t("settings.avatar.change") }}
          </VButton>
          <VButton v-if="profile.profile.avatarUrl" variant="ghost" :disabled="busy" @click="onRemove">{{ $t("settings.avatar.remove") }}</VButton>
        </div>
        <p class="text-xs text-text-subtle">{{ $t("settings.avatar.hint") }}</p>
        <p v-if="problem" role="alert" class="enter-up flex items-start gap-1.5 text-xs text-danger">
          <Icon name="lucide:circle-alert" class="mt-px size-3.5 shrink-0" aria-hidden="true" />{{ $t(`settings.avatar.problem.${problem}`) }}
        </p>
      </div>
      <input ref="input" type="file" accept="image/jpeg,image/png,image/webp" class="sr-only" tabindex="-1" aria-hidden="true" @change="onPick" />
    </div>

    <form class="flex flex-col gap-5" novalidate @submit.prevent="save">
      <VField :label="$t('settings.name')" :for="`${id}-name`" :error="errors.name" required>
        <input :id="`${id}-name`" v-model="name" v-bind="nameAttrs" type="text" maxlength="60" autocomplete="name" :class="inputClass" :aria-invalid="!!errors.name" />
      </VField>
      <VField :label="$t('auth.email')" :for="`${id}-email`" :hint="$t('settings.emailHint')">
        <input :id="`${id}-email`" :value="profile.email" type="email" dir="ltr" disabled :class="[inputClass, 'text-start disabled:opacity-60']" />
      </VField>
      <div class="flex sm:justify-end">
        <VButton type="submit" variant="primary" class="w-full sm:w-auto" :loading="saving" :disabled="!meta.dirty">{{ $t("settings.saveProfile") }}</VButton>
      </div>
    </form>
  </div>
</template>
