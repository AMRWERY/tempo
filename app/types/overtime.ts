export interface OvertimeEntry {
  id: string;
  /** YYYY-MM-DD */
  date: string;
  method: "range" | "manual";
  /** HH:mm */
  start?: string;
  /** HH:mm */
  end?: string;
  overnight?: boolean;
  breakMin: number;
  /** minutes, > 0 */
  duration: number;
  notes: string;
  createdAt: string;
}

export type OvertimeInput = Omit<OvertimeEntry, "id" | "createdAt">;

/** Using banked overtime, or a manual correction (signed minutes) */
export type OvertimeMovementKind = "use" | "adjust";

export interface OvertimeMovementInput {
  kind: OvertimeMovementKind;
  date: string;
  /** signed minutes: negative deducts */
  minutes: number;
  note: string;
}
