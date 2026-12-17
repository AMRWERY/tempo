<template>
  <header
    class="flex items-start justify-between gap-4 border-b border-border px-5 py-4"
  >
    <div class="min-w-0">
      <p class="numeric font-mono text-xs text-text-subtle">{{ tx.ref }}</p>
      <h2 class="mt-1 text-lg font-semibold">
        {{ t("transactions.details.title") }}
      </h2>
      <p class="mt-0.5 text-sm text-text-muted">
        {{ t("transactions.details.subtitle") }}
      </p>
    </div>
    <VIconButton
      icon="lucide:x"
      :label="t('common.close')"
      @click="emit('close')"
    />
  </header>

  <!-- success -->
  <div
    v-if="step === 'done'"
    class="flex flex-1 flex-col items-center justify-center gap-3 overflow-y-auto px-6 py-10 text-center"
  >
    <span
      class="grid size-14 place-items-center rounded-full bg-positive-soft text-positive"
      ><Icon name="lucide:circle-check" class="size-7" aria-hidden="true"
    /></span>
    <h3 class="text-lg font-semibold">
      {{ t("transactions.correct.doneTitle") }}
    </h3>
    <p class="max-w-xs text-sm text-text-muted">
      {{
        t("transactions.correct.doneBody", {
          ref: created?.ref ?? "",
          balance: view.balance(current, tx),
        })
      }}
    </p>
    <VButton variant="primary" class="mt-3" @click="emit('close')">{{
      t("transactions.correct.done")
    }}</VButton>
  </div>

  <!-- confirmation -->
  <div
    v-else-if="step === 'confirm'"
    class="flex flex-1 flex-col gap-5 overflow-y-auto px-5 py-5"
  >
    <h3 class="text-base font-semibold">
      {{ t("transactions.correct.confirmTitle") }}
    </h3>
    <p class="text-sm text-text-muted">
      {{ t("transactions.correct.confirmBody", { ref: tx.ref }) }}
    </p>
    <dl
      class="grid grid-cols-3 gap-2 rounded-card border border-border bg-surface-muted p-3 sm:p-4 [&>div]:min-w-0 [&_dd]:break-words"
    >
      <div>
        <dt class="text-xs text-text-muted">{{ t("leave.form.before") }}</dt>
        <dd class="numeric mt-1 font-bold">{{ view.balance(current, tx) }}</dd>
      </div>
      <div class="text-center">
        <dt class="text-xs text-text-muted">{{ t("leave.form.change") }}</dt>
        <dd
          class="numeric mt-1 font-bold"
          :class="tx.amount > 0 ? 'text-danger' : 'text-positive'"
        >
          {{ view.amount({ ...tx, amount: -tx.amount }) }}
        </dd>
      </div>
      <div class="text-end">
        <dt class="text-xs text-text-muted">{{ t("leave.form.after") }}</dt>
        <dd
          class="numeric mt-1 text-lg font-bold"
          :class="{ 'text-danger': wouldGoNegative }"
        >
          <animated-value
            :value="afterCorrection"
            :format="(n: number) => view.balance(n, tx)"
          />
        </dd>
      </div>
    </dl>
    <p
      v-if="wouldGoNegative"
      role="alert"
      class="flex items-start gap-2 text-xs text-danger"
    >
      <Icon
        name="lucide:circle-alert"
        class="mt-px size-3.5 shrink-0"
        aria-hidden="true"
      />{{ t("transactions.correct.negative") }}
    </p>
    <p
      v-if="failed"
      role="alert"
      class="enter-up flex items-start gap-2 text-xs text-danger"
    >
      <Icon
        name="lucide:circle-alert"
        class="mt-px size-3.5 shrink-0"
        aria-hidden="true"
      />{{ t("common.error") }}
    </p>
    <div class="mt-auto flex flex-col gap-3 sm:flex-row-reverse">
      <VButton
        variant="primary"
        :disabled="wouldGoNegative"
        :loading="saving"
        @click="confirm"
        >{{ t("transactions.correct.confirm") }}</VButton
      >
      <VButton @click="step = 'details'">{{
        t("transactions.correct.back")
      }}</VButton>
    </div>
  </div>

  <!-- details -->
  <template v-else>
    <div class="flex-1 overflow-y-auto px-5 py-5">
      <section class="rounded-card border border-border bg-surface-muted p-4">
        <div class="flex items-center justify-between gap-3">
          <span
            class="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold"
            :class="view.styles[tx.type].badge"
          >
            <Icon
              :name="view.styles[tx.type].icon"
              class="size-3"
              aria-hidden="true"
            />{{ t(`transactions.types.${tx.type}`) }}
          </span>
          <span class="numeric text-xs text-text-muted">{{
            fmt.date(tx.date)
          }}</span>
        </div>
        <p class="mt-3 flex items-baseline gap-2">
          <span
            class="numeric text-3xl font-bold"
            :class="view.styles[tx.type].amount"
            >{{ view.amount(tx) }}</span
          >
          <span class="text-xs text-text-muted">{{
            t(`transactions.unitLabel.${unit}`)
          }}</span>
        </p>
        <dl
          class="mt-4 flex flex-col gap-2 border-t border-border pt-3 text-sm"
        >
          <div class="flex justify-between gap-3">
            <dt class="text-text-muted">
              {{ t("transactions.details.balanceBefore") }}
            </dt>
            <dd class="numeric font-semibold">
              {{ view.balance(tx.balanceBefore, tx) }}
            </dd>
          </div>
          <div class="flex justify-between gap-3">
            <dt class="text-text-muted">
              {{ t("transactions.details.balanceAfter") }}
            </dt>
            <dd class="numeric font-semibold">
              {{ view.balance(tx.balanceAfter, tx) }}
            </dd>
          </div>
        </dl>
      </section>

      <dl class="mt-5 flex flex-col divide-y divide-border text-sm">
        <div class="py-3">
          <dt class="text-xs text-text-muted">
            {{ t("transactions.details.date") }}
          </dt>
          <dd class="mt-1 font-semibold">{{ fmt.dateLong(tx.date) }}</dd>
        </div>
        <div class="py-3">
          <dt class="text-xs text-text-muted">
            {{ t("transactions.details.unit") }}
          </dt>
          <dd class="mt-1 font-semibold">
            {{ t(`transactions.unitLabel.${unit}`)
            }}<template v-if="tx.balanceKey !== 'overtime'">
              · {{ view.category(tx) }}</template
            >
          </dd>
        </div>
        <div class="py-3">
          <dt class="text-xs text-text-muted">
            {{ t("transactions.details.notes") }}
          </dt>
          <dd class="mt-1 font-semibold">{{ view.description(tx) }}</dd>
        </div>
      </dl>

      <h3 class="mt-3 text-xs font-medium text-text-muted">
        {{ t("transactions.details.metadata") }}
      </h3>
      <dl
        class="mt-2 flex flex-col gap-3 rounded-card border border-border bg-surface-muted p-4 text-sm"
      >
        <div>
          <dt class="text-xs text-text-muted">
            {{ t("transactions.details.recorded") }}
          </dt>
          <dd class="numeric mt-0.5 font-mono font-semibold">{{ recorded }}</dd>
        </div>
        <div>
          <dt class="text-xs text-text-muted">
            {{ t("transactions.details.source") }}
          </dt>
          <dd class="mt-0.5 font-semibold">
            {{ tx.source ? t(`transactions.sources.${tx.source}`) : "—" }}
          </dd>
        </div>
      </dl>

      <div
        class="mt-5 flex items-start gap-3 rounded-card border border-border bg-surface-muted p-4"
      >
        <span
          class="grid size-8 shrink-0 place-items-center rounded-lg bg-primary-soft text-primary"
          ><Icon name="lucide:lock" class="size-4" aria-hidden="true"
        /></span>
        <div>
          <p class="text-sm font-semibold">
            {{ t("transactions.details.appendTitle") }}
          </p>
          <p class="mt-1 text-xs leading-relaxed text-text-muted">
            {{ t("transactions.details.appendBody") }}
          </p>
        </div>
      </div>
    </div>

    <footer
      class="flex items-center justify-end gap-3 border-t border-border px-5 py-4"
    >
      <p v-if="alreadyCorrected" class="me-auto text-xs text-text-subtle">
        {{ t("transactions.correct.already") }}
      </p>
      <VButton v-if="canCorrect" @click="step = 'confirm'">
        <Icon name="lucide:undo-2" aria-hidden="true" />{{
          t("transactions.correct.open")
        }}
      </VButton>
    </footer>
  </template>
</template>

<script lang="ts" setup>
import type { Transaction } from "~/types";

const props = defineProps<{ tx: Transaction }>();
const emit = defineEmits<{ close: [] }>();
const { t } = useI18n();
const fmt = useFormat();
const view = useTransactionView();
const ledger = useLedgerStore();
const toast = useToast();

const step = ref<"details" | "confirm" | "done">("details");
const created = ref<Transaction | null>(null);

const alreadyCorrected = computed(() =>
  ledger.transactions.some((x) => x.reversalOf === props.tx.id),
);
const canCorrect = computed(
  () =>
    props.tx.type !== "reversal" &&
    props.tx.type !== "opening_balance" &&
    !alreadyCorrected.value,
);
const unit = computed(() => props.tx.unit ?? "minutes");

const current = computed(() => ledger.balanceOf(props.tx.balanceKey));
const afterCorrection = computed(
  () => Math.round((current.value - props.tx.amount) * 1000) / 1000,
);
const wouldGoNegative = computed(() => afterCorrection.value < 0);

const recorded = computed(() => {
  const d = new Date(props.tx.createdAt).toISOString();
  return `${d.slice(0, 10)} ${d.slice(11, 16)} UTC`;
});

const saving = ref(false);
const failed = ref(false);

/** The server appends the linked reversal (and, for an overtime entry, keeps the list in step). */
async function confirm() {
  saving.value = true;
  failed.value = false;
  try {
    created.value = await ledger.correct(props.tx.id);
    toast.success(t("transactions.correct.toast"));
    step.value = "done";
  } catch {
    failed.value = true;
  } finally {
    saving.value = false;
  }
}
</script>