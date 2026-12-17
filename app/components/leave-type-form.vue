<template>
  <form class="flex flex-col gap-5" novalidate @submit.prevent="submit">
    <VField
      :label="$t('leave.form.name')"
      :for="`${id}-name`"
      :error="errors.name"
      required
    >
      <input
        :id="`${id}-name`"
        v-model="name"
        v-bind="nameAttrs"
        type="text"
        maxlength="40"
        :placeholder="$t('leave.form.namePlaceholder')"
        :class="inputClass"
        :aria-invalid="!!errors.name"
      />
    </VField>

    <fieldset :disabled="unitLocked">
      <legend class="mb-1.5 text-[13px] font-medium">
        {{ $t("leave.form.unit") }}
      </legend>
      <div
        class="grid grid-cols-2 rounded-control border border-border bg-surface-muted p-0.5"
        :class="{ 'opacity-60': unitLocked }"
      >
        <label
          v-for="u in units"
          :key="u.value"
          class="rounded-[9px] px-3 py-2.5 text-center text-sm font-medium transition-colors duration-(--motion-fast) has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-focus"
          :class="[
            unit === u.value
              ? 'bg-surface text-text shadow-sm'
              : 'text-text-muted',
            unitLocked
              ? 'cursor-not-allowed'
              : 'cursor-pointer hover:text-text',
          ]"
        >
          <input
            v-model="unit"
            type="radio"
            name="unit"
            :value="u.value"
            class="sr-only"
          />
          {{ $t(u.label) }}
        </label>
      </div>
    </fieldset>

    <VField
      :label="$t('leave.form.opening')"
      :for="`${id}-opening`"
      :error="errors.opening"
      :hint="editing ? $t('leave.form.openingLocked') : undefined"
    >
      <div class="relative">
        <input
          :id="`${id}-opening`"
          v-model="opening"
          v-bind="openingAttrs"
          type="number"
          inputmode="decimal"
          min="0"
          step="any"
          :disabled="editing"
          :class="[inputClass, 'pe-16 disabled:opacity-60']"
          :aria-invalid="!!errors.opening"
        />
        <span
          class="pointer-events-none absolute inset-y-0 end-3 flex items-center text-xs text-text-subtle"
          >{{ $t(`leave.units.${unit}`) }}</span
        >
      </div>
    </VField>

    <p
      class="flex items-start gap-2.5 rounded-control border border-border bg-surface-muted px-3.5 py-3 text-xs leading-relaxed text-text-muted"
    >
      <Icon
        name="lucide:info"
        class="mt-0.5 size-4 shrink-0 text-info"
        aria-hidden="true"
      />
      {{ $t("leave.form.unitNote") }}
    </p>

    <VField :label="$t('leave.form.description')" :for="`${id}-desc`" optional>
      <input
        :id="`${id}-desc`"
        v-model="description"
        type="text"
        maxlength="80"
        :placeholder="$t('leave.form.descriptionPlaceholder')"
        :class="inputClass"
      />
    </VField>

    <fieldset>
      <legend class="mb-2 text-[13px] font-medium">
        {{ $t("leave.form.color") }}
        <span class="font-normal text-text-subtle"
          >({{ $t("common.optional") }})</span
        >
      </legend>
      <div class="flex flex-wrap items-center gap-3">
        <label v-for="c in colors" :key="c" class="cursor-pointer">
          <input
            v-model="color"
            type="radio"
            name="color"
            :value="c"
            class="peer sr-only"
          />
          <span
            class="block size-7 rounded-full ring-2 ring-transparent ring-offset-2 ring-offset-surface-raised transition-shadow duration-(--motion-fast) peer-checked:ring-text peer-focus-visible:outline-2 peer-focus-visible:outline-focus"
            :class="`bg-${c}`"
            :title="$t(`leave.colors.${c}`)"
          />
          <span class="sr-only">{{ $t(`leave.colors.${c}`) }}</span>
        </label>
        <label class="cursor-pointer">
          <input
            v-model="color"
            type="radio"
            name="color"
            value="none"
            class="peer sr-only"
          />
          <span
            class="block rounded-full border border-border bg-surface-muted px-3 py-1 text-xs text-text-muted peer-checked:border-text peer-checked:text-text peer-focus-visible:outline-2 peer-focus-visible:outline-focus"
            >{{ $t("leave.colors.none") }}</span
          >
        </label>
      </div>
    </fieldset>

    <div
      class="flex flex-col gap-3 border-t border-border pt-5 sm:flex-row-reverse sm:justify-start"
    >
      <VButton type="submit" variant="primary" :loading="saving">{{
        $t("leave.form.saveType")
      }}</VButton>
      <VButton @click="emit('cancel')">{{ $t("common.cancel") }}</VButton>
    </div>
  </form>
</template>

<script lang="ts" setup>
import type { LeaveColor, LeaveType, LeaveTypeFormValues } from "~/types";

const props = defineProps<{ type?: LeaveType | null }>();
const emit = defineEmits<{ saved: []; cancel: [] }>();
const { t } = useI18n();
const store = useLeaveStore();
const view = useTransactionView();
const toast = useToast();
const id = useId();

const editing = !!props.type;
/** Unit is locked once the ledger holds rows for this type (balance-safe). */
const unitLocked = computed(
  () => editing && store.hasTransactions(props.type!.id),
);
const currentOpening = computed(() =>
  props.type ? store.statsOf(props.type.id).opening : 0,
);

const { errors, defineField, handleSubmit, setFieldError } =
  useForm<LeaveTypeFormValues>({
    initialValues: {
      name: props.type?.name ?? "",
      unit: props.type?.unit ?? "days",
      opening: editing ? currentOpening.value : 0,
      description: props.type?.description ?? "",
      color: props.type?.color ?? "primary",
    },
    validationSchema: {
      name: (v: string) => {
        const n = (v ?? "").trim();
        if (!n) return t("leave.validation.nameRequired");
        return (
          !store.types.some(
            (x) =>
              x.id !== props.type?.id &&
              x.name.toLowerCase() === n.toLowerCase(),
          ) || t("leave.validation.nameTaken")
        );
      },
      opening: (v: unknown) => {
        if (editing || v === "" || v == null) return true;
        const n = Number(v);
        return (
          (Number.isFinite(n) && n >= 0 && Math.round(n * 100) / 100 === n) ||
          t("leave.validation.openingInvalid")
        );
      },
    },
  });
const [name, nameAttrs] = defineField("name");
const [unit] = defineField("unit");
const [opening, openingAttrs] = defineField("opening");
const [description] = defineField("description");
const [color] = defineField("color");

const saving = ref(false);
const submit = handleSubmit(async (v) => {
  const base = {
    name: v.name.trim(),
    description: v.description.trim(),
    color: v.color,
  };
  saving.value = true;
  try {
    if (props.type) {
      await store.updateType(props.type.id, { ...base, unit: v.unit });
      toast.success(t("leave.toast.typeUpdated", { name: base.name }));
    } else {
      await store.addType({
        ...base,
        unit: v.unit,
        opening: Number(v.opening) || 0,
      });
      toast.success(t("leave.toast.typeAdded", { name: base.name }));
    }
    emit("saved");
  } catch (e) {
    if (apiErrorCode(e) === "duplicate")
      setFieldError("name", t("leave.validation.nameTaken"));
    else toast.error(t("common.error"));
  } finally {
    saving.value = false;
  }
});

const units = [
  { value: "days", label: "leave.units.days" },
  { value: "hours", label: "leave.units.hours" },
] as const;

const colors: LeaveColor[] = [
  "primary",
  "positive",
  "warning",
  "danger",
  "info",
];
</script>