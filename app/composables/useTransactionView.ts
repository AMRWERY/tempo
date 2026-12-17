import type { Transaction, TransactionStyle, TransactionType } from "~/types";

/** Presentation rules for ledger rows, shared by the table, mobile cards and detail dialog. */
export function useTransactionView() {
  const { t } = useI18n();
  const fmt = useFormat();
  const leave = useLeaveStore();

  const styles: Record<
    TransactionType,
    { icon: string; badge: string; amount: string }
  > = {
    overtime_earned: {
      icon: "lucide:plus",
      badge: "bg-positive-soft text-positive",
      amount: "text-positive",
    },
    leave_added: {
      icon: "lucide:plus",
      badge: "bg-positive-soft text-positive",
      amount: "text-positive",
    },
    overtime_used: {
      icon: "lucide:minus",
      badge: "bg-danger-soft text-danger",
      amount: "text-danger",
    },
    leave_used: {
      icon: "lucide:minus",
      badge: "bg-danger-soft text-danger",
      amount: "text-danger",
    },
    overtime_adjustment: {
      icon: "lucide:sliders-horizontal",
      badge: "bg-warning-soft text-warning",
      amount: "text-warning",
    },
    leave_adjustment: {
      icon: "lucide:sliders-horizontal",
      badge: "bg-warning-soft text-warning",
      amount: "text-warning",
    },
    reversal: {
      icon: "lucide:undo-2",
      badge: "bg-primary-soft text-primary",
      amount: "text-text",
    },
    opening_balance: {
      icon: "lucide:flag",
      badge: "bg-surface-muted text-text-muted",
      amount: "text-text",
    },
  };

  const unitOf = (tx: Transaction) => tx.unit ?? "minutes";

  const value = (n: number, unit: string) => {
    if (unit === "minutes") return fmt.duration(n);
    const abs = Math.abs(n);
    const num = new Intl.NumberFormat(fmt.tag.value, {
      minimumFractionDigits: 1,
      maximumFractionDigits: 2,
    }).format(abs);
    // vue-i18n picks the plural form by index, and throws for fractions below 2 (0.5, 1.3…), which
    // the count-up animation passes through. So choose the form explicitly: 0 / 1 / many.
    const plural = abs === 0 ? 0 : abs === 1 ? 1 : 2;
    return t(`units.${unit}`, plural, { named: { n: num } });
  };
  /** Amount with an explicit sign: direction never relies on colour alone. */
  const amount = (tx: Transaction) =>
    `${tx.amount < 0 ? "−" : "+"}${value(tx.amount, unitOf(tx))}`;
  const balance = (n: number, tx: Transaction) => value(n, unitOf(tx));

  const category = (tx: Transaction) =>
    tx.balanceKey === "overtime"
      ? t("transactions.categories.overtime")
      : (leave.nameOf(tx) ?? t("transactions.categories.leave"));

  const description = (tx: Transaction) => {
    const n = tx.note ?? "";
    if (tx.type === "reversal" && /^(edit|delete):/.test(n)) {
      const [kind, d] = n.split(":");
      return t(
        `transactions.desc.${kind === "edit" ? "reversalEdit" : "reversalDelete"}`,
        { date: fmt.date(d!) },
      );
    }
    if (tx.type === "reversal" && n.startsWith("correct:")) return t("transactions.desc.reversalCorrect", { ref: n.slice(8) });
    return n || t(`transactions.types.${tx.type}`);
  };

  /** live leave-type name (survives renames) */
  const leaveName = (tx: Transaction) => leave.nameOf(tx);

  return { leaveName, styles, value, amount, balance, category, description };
}