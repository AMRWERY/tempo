<template>
  <form class="flex flex-col gap-5" novalidate @submit.prevent="submit">
    <div
      class="flex items-center justify-between gap-3 rounded-control border border-border bg-surface-muted px-3.5 py-2.5 text-sm"
    >
      <span class="text-text-muted">{{ $t("overtime.move.available") }}</span>
      <span class="numeric font-bold text-positive">{{
        fmt.duration(Math.round(availableShown))
      }}</span>
    </div>

    <fieldset>
      <legend class="sr-only">{{ $t("leave.form.action") }}</legend>
      <div
        class="grid grid-cols-2 rounded-control border border-border bg-surface-muted p-0.5"
      >
        <label
          v-for="tab in tabs"
          :key="tab.value"
          class="cursor-pointer rounded-[9px] px-2 py-2.5 text-center text-sm font-medium transition-colors duration-(--motion-fast) has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-focus"
          :class="
            kind === tab.value
              ? 'bg-surface text-text shadow-sm'
              : 'text-text-muted hover:text-text'
          "
        >
          <input
            v-model="kind"
            type="radio"
            name="kind"
            :value="tab.value"
            class="sr-only"
          />
          {{ $t(tab.label) }}
        </label>
      </div>
    </fieldset>

    <VField
      :label="$t('leave.form.date')"
      :for="`${id}-date`"
      :error="errors.date"
      required
    >
      <input
        :id="`${id}-date`"
        v-model="date"
        v-bind="dateAttrs"
        type="date"
        :class="inputClass"
        :aria-invalid="!!errors.date"
      />
    </VField>

    <fieldset v-if="kind === 'adjust'">
      <legend class="mb-1.5 text-[13px] font-medium">
        {{ $t("overtime.move.direction") }}
      </legend>
      <div
        class="grid grid-cols-2 rounded-control border border-border bg-surface-muted p-0.5"
      >
        <label
          v-for="d in ['add', 'deduct'] as const"
          :key="d"
          class="cursor-pointer rounded-[9px] px-2 py-2.5 text-center text-sm font-medium transition-colors duration-(--motion-fast) has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-focus"
          :class="
            direction === d
              ? 'bg-surface text-text shadow-sm'
              : 'text-text-muted hover:text-text'
          "
        >
          <input
            v-model="direction"
            type="radio"
            name="direction"
            :value="d"
            class="sr-only"
          />
          {{ $t(`overtime.move.${d}`) }}
        </label>
      </div>
    </fieldset>

    <div class="grid grid-cols-2 gap-4">
      <VField
        :label="$t('overtime.form.hours')"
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
          step="1"
          placeholder="0"
          :class="inputClass"
          :aria-invalid="!!errors.hours"
        />
      </VField>
      <VField :label="$t('overtime.form.minutes')" :for="`${id}-m`">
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
          :aria-describedby="errors.minutes ? `${id}-m-error` : undefined"
        />
      </VField>
    </div>
    <p
      v-if="errors.minutes"
      :id="`${id}-m-error`"
      role="alert"
      class="enter-up -mt-3 text-xs text-danger"
    >
      {{ errors.minutes }}
    </p>

    <VField
      :label="
        $t(
          kind === 'adjust' ? 'leave.form.reason' : 'leave.form.reasonOptional',
        )
      "
      :for="`${id}-note`"
      :error="errors.note"
      :optional="kind !== 'adjust'"
      :required="kind === 'adjust'"
    >
      <textarea
        :id="`${id}-note`"
        v-model="note"
        rows="2"
        maxlength="200"
        :placeholder="$t(`overtime.move.placeholder.${kind}`)"
        :class="[inputClass, 'h-auto resize-none py-2.5']"
        :aria-invalid="!!errors.note"
      />
    </VField>

    <div
      class="rounded-card border border-border bg-surface-muted p-4"
      aria-live="polite"
    >
      <div
        class="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-xs"
      >
        <p class="font-medium text-text-muted">
          {{ $t("overtime.move.preview") }}
        </p>
        <p class="text-text-subtle">
          {{
            $t("leave.form.creates", {
              type: $t(`transactions.types.${txType[kind]}`),
            })
          }}
        </p>
      </div>
      <dl class="mt-3 grid grid-cols-3 items-end gap-2">
        <div>
          <dt class="text-xs text-text-muted">{{ $t("leave.form.before") }}</dt>
          <dd class="numeric mt-1 font-bold">
            {{ fmt.duration(Math.round(availableShown)) }}
          </dd>
        </div>
        <div class="text-center">
          <dt class="text-xs text-text-muted">{{ $t("leave.form.change") }}</dt>
          <dd
            class="numeric mt-1 font-bold"
            :class="
              change == null
                ? 'text-text-subtle'
                : change < 0
                  ? 'text-danger'
                  : 'text-positive'
            "
          >
            {{
              change == null ? "—" : fmt.signedDuration(Math.round(changeShown))
            }}
          </dd>
        </div>
        <div class="text-end">
          <dt class="text-xs text-text-muted">{{ $t("leave.form.after") }}</dt>
          <dd
            class="numeric mt-1 text-lg font-bold"
            :class="
              invalidResult
                ? 'text-danger'
                : resulting == null
                  ? 'text-text-subtle'
                  : ''
            "
          >
            {{
              resulting == null ? "—" : fmt.duration(Math.round(resultingShown))
            }}
          </dd>
        </div>
      </dl>
    </div>

    <div
      class="flex flex-col gap-3 border-t border-border pt-5 sm:flex-row-reverse sm:justify-start"
    >
      <VButton type="submit" variant="primary" :loading="saving">{{
        $t("leave.form.saveTransaction")
      }}</VButton>

      <VButton @click="emit('cancel')">{{ $t("common.cancel") }}</VButton>
    </div>
  </form>
</template>

<script lang="ts" setup>
import type { OvertimeMovementFormValues } from "~/types";

const kind = defineModel<"use" | "adjust">("kind", { required: true });
const emit = defineEmits<{ saved: []; cancel: [] }>();
const { t } = useI18n();
const fmt = useFormat();
const store = useOvertimeStore();
const ledger = useLedgerStore();
const toast = useToast();
const id = useId();

const available = computed(() => ledger.overtimeBalance);

const num = (v: unknown) => (v === "" || v == null ? 0 : Number(v));
const totalOf = (f: { hours: unknown; minutes: unknown }) =>
  num(f.hours) * 60 + num(f.minutes);
/** use: always a deduction; adjust: the chosen direction */
const signedOf = (f: {
  direction: string;
  hours: unknown;
  minutes: unknown;
}) =>
  kind.value === "use" || f.direction === "deduct" ? -totalOf(f) : totalOf(f);

const {
  errors,
  values,
  defineField,
  handleSubmit,
  validate,
  submitCount,
  setFieldError,
} = useForm<OvertimeMovementFormValues>({
  initialValues: {
    date: todayISO(),
    direction: "add",
    hours: "",
    minutes: "",
    note: "",
  },
  validationSchema: {
    date: (v: string) => !!v || t("validation.dateRequired"),
    hours: (v: unknown) => {
      if (v === "" || v == null) return true;
      const n = Number(v);
      return (
        (Number.isInteger(n) && n >= 0 && n <= 999) ||
        t("validation.hoursInvalid")
      );
    },
    minutes: (v: unknown, ctx: any) => {
      const f = ctx.form as OvertimeMovementFormValues;
      if (v !== "" && v != null) {
        const n = Number(v);
        if (!(Number.isInteger(n) && n >= 0 && n <= 59))
          return t("validation.minutesInvalid");
      }
      const total = totalOf({ hours: f.hours, minutes: v });
      if (total <= 0) return t("validation.durationPositive");
      if (
        available.value +
          signedOf({ direction: f.direction, hours: f.hours, minutes: v }) <
        0
      )
        return t(
          kind.value === "use"
            ? "overtime.move.exceeds"
            : "overtime.move.negative",
          { available: fmt.duration(available.value) },
        );
      return true;
    },
    note: (v: string) =>
      kind.value !== "adjust" ||
      !!(v ?? "").trim() ||
      t("leave.validation.reasonRequired"),
  },
});
const [date, dateAttrs] = defineField("date");
const [direction] = defineField("direction");
const [hours, hoursAttrs] = defineField("hours");
const [minutes, minutesAttrs] = defineField("minutes");
const [note] = defineField("note");

watch([kind, direction], () => {
  if (submitCount.value) validate();
  else {
    setFieldError("minutes", undefined);
    setFieldError("note", undefined);
  }
});

const change = computed(() => (totalOf(values) > 0 ? signedOf(values) : null));
const resulting = computed(() =>
  change.value == null ? null : available.value + change.value,
);
const availableShown = useAnimatedNumber(available);
const changeShown = useAnimatedNumber(() => change.value ?? 0);
const resultingShown = useAnimatedNumber(() => resulting.value ?? 0);
const invalidResult = computed(
  () => resulting.value != null && resulting.value < 0,
);

const saving = ref(false);
const submit = handleSubmit(async (v) => {
  saving.value = true;
  try {
    await store.recordMovement({
      kind: kind.value,
      date: v.date,
      minutes: signedOf(v),
      note: v.note.trim(),
    });
    toast.success(
      t("overtime.move.toast", {
        balance: fmt.duration(ledger.overtimeBalance),
      }),
    );
    emit("saved");
  } catch (e) {
    if (apiErrorCode(e) === "insufficient_balance") {
      await ledger.load();
      setFieldError(
        "minutes",
        t(
          kind.value === "use"
            ? "overtime.move.exceeds"
            : "overtime.move.negative",
          { available: fmt.duration(available.value) },
        ),
      );
    } else {
      toast.error(t("common.error"));
    }
  } finally {
    saving.value = false;
  }
});

const tabs = [
  { value: "use", label: "overtime.move.tabUse" },
  { value: "adjust", label: "overtime.move.tabAdjust" },
] as const;

const txType = { use: "overtime_used", adjust: "overtime_adjustment" } as const;
</script>