<template>
  <div class="relative">
    <input
      v-bind="$attrs"
      :id="id"
      v-model="model"
      :type="show ? 'text' : 'password'"
      :autocomplete="autocomplete"
      dir="ltr"
      :class="[inputClass, 'pe-12 text-start']"
      :aria-invalid="invalid"
    />
    <button
      type="button"
      class="absolute inset-y-0 end-1 my-auto grid size-10 place-items-center rounded-lg text-text-subtle transition-colors duration-(--motion-fast) hover:text-text"
      :aria-label="t(show ? 'auth.hide' : 'auth.show')"
      :aria-pressed="show"
      @click="show = !show"
    >
      <Icon
        :name="show ? 'lucide:eye-off' : 'lucide:eye'"
        class="size-4"
        aria-hidden="true"
      />
    </button>
  </div>
</template>

<script lang="ts" setup>
const { t } = useI18n();

defineOptions({ inheritAttrs: false });

const model = defineModel<string>({ required: true });

defineProps<{ id: string; autocomplete: string; invalid?: boolean }>();

const show = ref(false);
</script>