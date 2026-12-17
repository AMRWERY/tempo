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

    <template v-if="!editing">
      <div class="flex flex-col gap-5">
        <VField :label="$t('leave.form.start')" :for="`${id}-start`" :error="errors.start" required>
          <input
            :id="`${id}-start`"
            v-model="start"
            v-bind="startAttrs"
            type="date"
            :class="inputClass"
            :aria-invalid="!!errors.start"
            required
          />
        </VField>
        <VField :label="$t('leave.form.end')" :for="`${id}-end`" :error="errors.end" required>
          <input
            :id="`${id}-end`"
            v-model="end"
            v-bind="endAttrs"
            type="date"
            :min="start || undefined"
            :class="inputClass"
            :aria-invalid="!!errors.end"
            required
          />
        </VField>
      </div>
      <p
        v-if="days > 0"
        class="-mt-2 flex items-start gap-2.5 rounded-control border border-border bg-surface-muted px-3.5 py-3 text-xs leading-relaxed text-text-muted"
        aria-live="polite"
      >
        <Icon name="lucide:calendar-minus" class="mt-0.5 size-4 shrink-0 text-info" aria-hidden="true" />
        {{ $t("leave.form.deductNote", { n: fmt.number(days), limit: fmt.number(WORK.annualLeaveDays) }, days) }}
      </p>
    </template>

    <fieldset v-if="editing" :disabled="unitLocked">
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
          readonly
          :class="[inputClass, 'pe-16 read-only:cursor-default read-only:opacity-70']"
          :aria-invalid="!!errors.opening"
        />
        <span
          class="pointer-events-none absolute inset-y-0 end-3 flex items-center text-xs text-text-subtle"
          >{{ $t(`leave.units.${unit}`) }}</span
        >
      </div>
    </VField>

    <p
      v-if="editing"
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
import type { LeaveType, LeaveTypeFormValues } from "~/types";

const props = defineProps<{ type?: LeaveType | null }>();
const emit = defineEmits<{ saved: []; cancel: [] }>();
const { t } = useI18n();
const store = useLeaveStore();
const view = useTransactionView();
const toast = useToast();
const fmt = useFormat();
const id = useId();

const editing = !!props.type;
/** Unit is locked once the ledger holds rows for this type (balance-safe). */
const unitLocked = computed(
  () => editing && store.hasTransactions(props.type!.id),
);
const currentOpening = computed(() =>
  props.type ? store.statsOf(props.type.id).opening : 0,
);

const { errors, defineField, handleSubmit, setFieldError, validateField } =
  useForm<LeaveTypeFormValues>({
    initialValues: {
      name: props.type?.name ?? "",
      unit: props.type?.unit ?? "days",
      start: "",
      end: "",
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
      start: (v: string) => editing || !!v || t("leave.validation.startRequired"),
      end: (v: string, ctx: any) => {
        if (editing) return true;
        if (!v) return t("leave.validation.endRequired");
        const f = ctx.form as LeaveTypeFormValues;
        if (!f.start) return true;
        if (v < f.start) return t("leave.validation.endBeforeStart");
        return workingDays(f.start, v) > 0 || t("leave.validation.noWorkingDays");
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
const [start, startAttrs] = defineField("start");
const [end, endAttrs] = defineField("end");
const [opening, openingAttrs] = defineField("opening");
const [description] = defineField("description");

/** Working days between the two dates; they are deducted from the annual balance on save. */
const days = computed(() => (editing ? 0 : workingDays(start.value, end.value)));

watch(start, () => end.value && validateField("end"));
// When creating, the opening balance is simply the selected days (it is then recorded as used).
if (!editing) watch(days, (n) => (opening.value = n), { immediate: true });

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
      // The days are funded by the opening balance, then recorded as used: this type ends at 0
      // and the annual (21-day) figure drops by the working days of the period.
      const n = workingDays(v.start, v.end);
      const created = await store.addType({
        ...base,
        unit: "days",
        opening: n,
      });
      await store.record(created, {
        kind: "use",
        date: v.start,
        amount: n,
        note: `${v.start} → ${v.end}`,
      });
      toast.success(t("leave.toast.typeAddedDeducted", { name: base.name, n: fmt.number(n) }));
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
</script>