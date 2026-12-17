export interface Toast {
  id: number;
  message: string;
  kind: "success" | "error";
}

/** Page-wide animated changes (see utils/viewTransition.ts) */
export type ViewTransitionKind = "theme" | "locale";

export interface TransactionStyle {
  icon: string;
  badge: string;
  amount: string;
}

export interface RangeInput {
  start: string;
  end: string;
  overnight: boolean;
  breakMin: number;
}
