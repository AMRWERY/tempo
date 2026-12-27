<template>
  <form class="flex flex-col gap-5" novalidate @submit.prevent="submit">
    <VField
      :label="t('overtime.form.date')"
      :for="`${id}-date`"
      :error="errors.date"
      :hint="isDayOff(date) ? t('work.dayOffHint') : undefined"
      required
    >
      <input
        :id="`${id}-date`"
        v-model="date"
        v-bind="dateAttrs"
        type="date"
        :class="inputClass"
        :aria-invalid="!!errors.date"
        required
      />
    </VField>

    <div class="grid grid-cols-2 gap-4">
      <VField
        :label="t('overtime.form.hours')"
        :for="`${id}-h`"
        :error="errors.hours"
      >
        <input
          :id="`${id}-h`"
          v-model="hours"
          v-bind="hoursAttrs"
          type="number"
          inputmode="numeric"
          min="0"
          max="24"
          step="1"
          placeholder="0"
          :class="inputClass"
          :aria-invalid="!!errors.hours"
        />
      </VField>
      <VField
        :label="t('overtime.form.minutes')"
        :for="`${id}-m`"
        :error="errors.minutes"
      >
        <input
          :id="`${id}-m`"
          v-model="minutes"
          v-bind="minutesAttrs"
          type="number"
          inputmode="numeric"
          min="0"
          max="59"
          step="1"
          placeholder="0"
          :class="inputClass"
          :aria-invalid="!!errors.minutes"
        />
      </VField>
    </div>
    <p class="-mt-3 text-xs text-text-subtle">
      {{ t("overtime.form.workedHint", { daily: fmtDuration(WORK.dailyMinutes) }) }}
    </p>

    <div
      class="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 rounded-card border border-border bg-surface-muted px-4 py-4"
      aria-live="polite"
    >
      <div class="min-w-0">
        <p class="text-[13px] font-medium text-info">
          {{ t("overtime.form.calculated") }}
        </p>
        <p class="mt-1 text-xs text-text-subtle">
          {{ breakdown ?? t("overtime.form.willRecord") }}
        </p>
      </div>
      <p
        class="numeric flex shrink-0 items-baseline gap-1.5"
        :class="preview ? 'text-positive' : 'text-text-subtle'"
      >
        <span class="text-3xl font-bold">{{
          preview ? Math.floor(preview / 60) : "–"
        }}</span>
        <span class="me-2 text-xs text-text-muted">{{
          t("overtime.form.hoursWord")
        }}</span>
        <span class="text-3xl font-bold">{{
          preview ? preview % 60 : "–"
        }}</span>
        <span class="text-xs text-text-muted">{{
          t("overtime.form.minutesWord")
        }}</span>
      </p>
    </div>

    <VField :label="t('overtime.form.notes')" :for="`${id}-notes`" optional>
      <textarea
        :id="`${id}-notes`"
        v-model="notes"
        rows="2"
        maxlength="300"
        :placeholder="t('overtime.form.notesPlaceholder')"
        :class="[inputClass, 'h-auto resize-none py-2.5']"
      />
    </VField>

    <div
      class="mt-1 flex flex-col-reverse gap-3 border-t border-border pt-5 sm:flex-row sm:justify-end"
    >
      <VButton @click="emit('cancel')">{{ t("common.cancel") }}</VButton>
      <VButton type="submit" variant="primary" :loading="saving">
        {{ t(entry ? "overtime.form.saveChanges" : "overtime.form.save") }}
      </VButton>
    </div>
  </form>
</template>

<script lang="ts" setup>
import type { OvertimeEntry, OvertimeFormValues, OvertimeInput } from "~/types";

const props = defineProps<{ entry?: OvertimeEntry | null }>();
const emit = defineEmits<{ saved: []; cancel: [] }>();

const { t } = useI18n();
const { duration: fmtDuration } = useFormat();
const store = useOvertimeStore();
const toast = useToast();

/** Keeps unsaved input alive across a language switch (which remounts the page). */
const draft = useState<{
  editId: string | null;
  values: OvertimeFormValues;
} | null>("overtime-draft", () => null);

const editId = props.entry?.id ?? null;

const fromEntry = (e: OvertimeEntry): OvertimeFormValues => ({
  date: e.date,
  hours: Math.floor(workedFromOvertime(e.duration, e.date) / 60),
  minutes: workedFromOvertime(e.duration, e.date) % 60,
  notes: e.notes,
});
const blank = (): OvertimeFormValues => ({
  date: todayISO(),
  hours: "",
  minutes: "",
  notes: "",
});
const num = (v: unknown) => (v === "" || v == null ? NaN : Number(v));

const initial =
  draft.value && draft.value.editId === editId
    ? draft.value.values
    : props.entry
      ? fromEntry(props.entry)
      : blank();

const {
  values,
  errors,
  defineField,
  handleSubmit,
  validateField,
  submitCount,
} = useForm<OvertimeFormValues>({
  initialValues: initial,
  validationSchema: {
    date: (v: string) => !!v || t("validation.dateRequired"),
    hours: (v: unknown) => {
      if (v === "" || v == null) return true;
      const n = Number(v);
      return (
        (Number.isInteger(n) && n >= 0 && n <= 24) ||
        t("validation.hoursInvalid")
      );
    },
    minutes: (v: unknown, ctx: any) => {
      const f = ctx.form as OvertimeFormValues;
      if (v !== "" && v != null) {
        const n = Number(v);
        if (!(Number.isInteger(n) && n >= 0 && n <= 59))
          return t("validation.minutesInvalid");
      }
      const worked = (num(f.hours) || 0) * 60 + (num(v) || 0);
      if (worked <= 0) return t("validation.durationPositive");
      if (overtimeFromWorked(worked, f.date) > 0) return true;
      return isDayOff(f.date)
        ? t("validation.workedPositive")
        : t("validation.workedUnder", { daily: fmtDuration(WORK.dailyMinutes) });
    },
  },
});

const [date, dateAttrs] = defineField("date");
const [hours, hoursAttrs] = defineField("hours");
const [minutes, minutesAttrs] = defineField("minutes");
const [notes] = defineField("notes");

watch(values, (v) => (draft.value = { editId, values: { ...v } }), {
  deep: true,
});

// The overtime depends on the date too (a day off counts in full), so re-check when it changes.
watch([date, hours], () => submitCount.value && validateField("minutes"));
watch(date, () => (hours.value !== "" || minutes.value !== "") && validateField("minutes"));

/** Time worked that day, in minutes (null while nothing is typed). */
const workedMinutes = computed<number | null>(() => {
  if (hours.value === "" && minutes.value === "") return null;
  return (num(hours.value) || 0) * 60 + (num(minutes.value) || 0);
});

/** Overtime to record: the time worked above the regular day (all of it on a day off). */
const preview = computed<number | null>(() => {
  if (workedMinutes.value == null) return null;
  const overtime = overtimeFromWorked(workedMinutes.value, date.value);
  return overtime > 0 ? overtime : null;
});

const breakdown = computed<string | null>(() => {
  if (preview.value == null || workedMinutes.value == null) return null;
  return isDayOff(date.value)
    ? t("overtime.form.breakdownDayOff", { worked: fmtDuration(workedMinutes.value) })
    : t("overtime.form.breakdown", { worked: fmtDuration(workedMinutes.value), regular: fmtDuration(WORK.dailyMinutes) });
});

const saving = ref(false);
const saveFailed = ref(false);

const submit = handleSubmit(async (v) => {
  if (preview.value == null) return;
  saving.value = true;
  saveFailed.value = false;
  try {
    const input: OvertimeInput = {
      date: v.date,
      method: "manual",
      breakMin: 0,
      duration: preview.value,
      notes: v.notes.trim(),
    };
    if (props.entry) await store.update(props.entry.id, input);
    else await store.add(input);
    toast.success(
      t(props.entry ? "overtime.toast.updated" : "overtime.toast.saved", {
        duration: fmtDuration(input.duration),
      }),
    );
    emit("saved");
  } catch {
    saveFailed.value = true;
    toast.error(t("overtime.toast.failed"));
  } finally {
    saving.value = false;
  }
});

const inputClass =
  "h-11 w-full rounded-control border border-border bg-surface-muted px-3 text-sm text-text placeholder:text-text-subtle transition-colors duration-(--motion-normal) focus-visible:border-focus aria-[invalid=true]:border-danger";
const id = useId();
</script>