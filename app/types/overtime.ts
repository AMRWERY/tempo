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
