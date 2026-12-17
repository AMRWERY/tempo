import type { LeaveColor, LeaveUnit } from "./leave";

export interface OvertimeFormValues {
  date: string;
  hours: number | string;
  minutes: number | string;
  notes: string;
}

export interface OvertimeMovementFormValues {
  date: string;
  direction: "add" | "deduct";
  hours: number | string;
  minutes: number | string;
  note: string;
}

export interface LeaveTypeFormValues {
  name: string;
  unit: LeaveUnit;
  /** YYYY-MM-DD, required when creating */
  start: string;
  end: string;
  opening: number | string;
  description: string;
  color: LeaveColor;
}

export interface LeaveActionFormValues {
  date: string;
  amount: number | string;
  note: string;
}

export interface LoginFormValues {
  email: string;
  password: string;
}

export interface TransactionFilters {
  search: string;
  range: string;
  category: string;
  leaveType: string;
}

export interface ProfileFormValues {
  name: string;
}

export interface PasswordFormValues {
  current: string;
  next: string;
  confirm: string;
}
