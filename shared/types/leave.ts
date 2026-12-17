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

export interface LeaveTotal {
  unit: LeaveUnit;
  count: number;
  total: number;
}
