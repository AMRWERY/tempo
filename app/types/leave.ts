export type LeaveUnit = "days" | "hours";
export type LeaveAction = "add" | "use" | "adjust";
export type LeaveColor = "none" | "primary" | "positive" | "warning" | "danger" | "info";

export interface LeaveType {
  id: string;
  name: string;
  unit: LeaveUnit;
  description: string;
  color: LeaveColor;
  createdAt: string;
}

export interface LeaveTypeInput {
  name: string;
  unit: LeaveUnit;
  description: string;
  color: LeaveColor;
}

export interface LeaveTypeCreateInput extends LeaveTypeInput {
  opening: number;
}

/** A vacation you took: creates a leave type and records its working days as used. */
export interface LeaveTakenInput {
  name: string;
  description: string;
  color: LeaveColor;
  /** YYYY-MM-DD */
  start: string;
  end: string;
  /** working days between start and end */
  days: number;
}

export interface LeaveMovementInput {
  kind: LeaveAction;
  date: string;
  /** signed: positive adds to the balance, negative deducts */
  amount: number;
  note: string;
}

export interface LeaveStats {
  opening: number;
  additions: number;
  /** negative or zero */
  used: number;
  adjustments: number;
  available: number;
}
