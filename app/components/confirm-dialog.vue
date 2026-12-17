<template>
  <VDialog v-model="open" :title="title">
    <p class="text-sm text-text-muted">{{ message }}</p>
    <div class="mt-6 flex justify-end gap-3">
      <VButton @click="open = false">{{ t("common.cancel") }}</VButton>

      <VButton
        variant="danger"
        @click="
          emit('confirm');
          open = false;
        "
        >{{ confirmLabel }}</VButton
      >
    </div>
  </VDialog>
</template>

<script lang="ts" setup>
const { t } = useI18n();

const open = defineModel<boolean>({ required: true });

defineProps<{ title: string; message: string; confirmLabel: string }>();

const emit = defineEmits<{ confirm: [] }>();
</script>