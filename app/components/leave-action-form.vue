<template>
  <form class="flex flex-col gap-5" novalidate @submit.prevent="submit">
    <fieldset>
      <legend class="sr-only">{{ $t("leave.form.action") }}</legend>
      <div
        class="grid grid-cols-3 rounded-control border border-border bg-surface-muted p-0.5"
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

    <button
      v-if="kind === 'add' && type.unit === 'days'"
      type="button"
      class="-mb-2 inline-flex items-center gap-1.5 self-start rounded-full border border-border bg-surface-muted px-3 py-1.5 text-xs font-medium text-text-muted transition-colors hover:border-primary hover:text-primary"
      @click="amount = String(WORK.annualLeaveDays)"
    >
      <Icon name="lucide:calendar-plus" class="size-3.5" aria-hidden="true" />{{
        $t("work.annualFill", { n: fmt.number(WORK.annualLeaveDays) })
      }}
    </button>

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

    <VField
      :label="
        $t(kind === 'adjust' ? 'leave.form.adjustAmount' : 'leave.form.amount')
      "
      :for="`${id}-amount`"
      :error="errors.amount"
      :hint="kind === 'adjust' ? $t('leave.form.adjustHint') : undefined"
      required
    >
      <div class="relative">
        <input
          :id="`${id}-amount`"
          v-model="amount"
          v-bind="amountAttrs"
          type="number"
          inputmode="decimal"
          :min="kind === 'adjust' ? undefined : 0"
          step="any"
          placeholder="0.0"
          :class="[inputClass, 'pe-16']"
          :aria-invalid="!!errors.amount"
        />
        <span
          class="pointer-events-none absolute inset-y-0 end-3 flex items-center text-xs text-text-subtle"
          >{{ $t(`leave.units.${type.unit}`) }}</span
        >
      </div>
    </VField>

    <VField
      :label="$t(kind === 'adjust' ? 'leave.form.reason' : 'leave.form.note')"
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
        :placeholder="$t(`leave.form.placeholder.${kind}`)"
        :class="[inputClass, 'h-auto resize-none py-2.5']"
        :aria-invalid="!!errors.note"
      />
    </VField>

    <!-- review before saving: before / change / after -->
    <div
      class="rounded-card border border-border bg-surface-muted p-4"
      aria-live="polite"
    >
      <div
        class="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-xs"
      >
        <p class="font-medium text-text-muted">{{ $t("leave.form.impact") }}</p>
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
          <dd class="numeric mt-1 font-bold">{{ money(available) }}</dd>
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
              change == null ? "—" : `${change < 0 ? "−" : "+"}${money(change)}`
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
            {{ resulting == null ? "—" : money(resulting) }}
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
import type { LeaveAction, LeaveActionFormValues, LeaveType } from "~/types";

const props = defineProps<{ type: LeaveType }>();
const kind = defineModel<LeaveAction>("kind", { required: true });
const emit = defineEmits<{ saved: []; cancel: [] }>();
const { t } = useI18n();
const store = useLeaveStore();
const toast = useToast();
const view = useTransactionView();
const id = useId();
const fmt = useFormat();

const available = computed(() => store.statsOf(props.type.id).available);
const money = (n: number) => view.value(n, props.type.unit);

/** add: +amount, use: −amount, adjust: amount as typed (may be negative). */
const signed = (raw: unknown) => {
  const n = Number(raw);
  return kind.value === "use" ? -Math.abs(n) : n;
};

const {
  errors,
  defineField,
  handleSubmit,
  validate,
  submitCount,
  setFieldError,
} = useForm<LeaveActionFormValues>({
  initialValues: { date: todayISO(), amount: "", note: "" },
  validationSchema: {
    date: (v: string) => !!v || t("validation.dateRequired"),
    amount: (v: unknown) => {
      if (v === "" || v == null) return t("leave.validation.amountRequired");
      const n = Number(v);
      if (!Number.isFinite(n) || Math.round(n * 100) / 100 !== n)
        return t("leave.validation.amountInvalid");
      if (kind.value === "adjust" ? n === 0 : n <= 0)
        return t(
          kind.value === "adjust"
            ? "leave.validation.adjustNonZero"
            : "leave.validation.amountPositive",
        );
      if (available.value + signed(n) < 0)
        return t(
          kind.value === "use"
            ? "leave.validation.exceeds"
            : "leave.validation.negative",
          { available: money(available.value) },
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
const [amount, amountAttrs] = defineField("amount");
const [note] = defineField("note");

// switching tab re-validates what was already typed against the new rule set
watch(kind, () => {
  if (submitCount.value) validate();
  else {
    setFieldError("amount", undefined);
    setFieldError("note", undefined);
  }
});

const resulting = computed(() =>
  amount.value === "" || !Number.isFinite(Number(amount.value))
    ? null
    : Math.round((available.value + signed(amount.value)) * 1000) / 1000,
);

const invalidResult = computed(
  () => resulting.value != null && resulting.value < 0,
);

const saving = ref(false);
const submit = handleSubmit(async (v) => {
  saving.value = true;
  try {
    await store.record(props.type, {
      kind: kind.value,
      date: v.date,
      amount: signed(v.amount),
      note: v.note.trim(),
    });
    toast.success(
      t("leave.toast.balanceUpdated", {
        name: props.type.name,
        balance: money(available.value),
      }),
    );
    emit("saved");
  } catch (e) {
    // the database is the final guard: it refuses a negative balance
    if (apiErrorCode(e) === "insufficient_balance") {
      await store.load();
      setFieldError(
        "amount",
        t(
          kind.value === "use"
            ? "leave.validation.exceeds"
            : "leave.validation.negative",
          { available: money(available.value) },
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
  { value: "add", label: "leave.tabs.add" },
  { value: "use", label: "leave.tabs.use" },
  { value: "adjust", label: "leave.tabs.adjust" },
] as const;

const txType = {
  add: "leave_added",
  use: "leave_used",
  adjust: "leave_adjustment",
} as const;

const change = computed(() =>
  amount.value === "" || !Number.isFinite(Number(amount.value))
    ? null
    : signed(amount.value),
);
</script>