import type { LeaveColor, LeaveUnit } from "./leave";

export interface OvertimeFormValues {
  date: string;
  /** time worked that day; only the part above the regular day is recorded as overtime */
  hours: number | string;
  minutes: number | string;
  notes: string;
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

export interface LoginFormValues {
  email: string;
  password: string;
}

export interface TransactionFilters {
  search: string;
  range: string;
}

export interface ProfileFormValues {
  name: string;
}

export interface PasswordFormValues {
  current: string;
  next: string;
  confirm: string;
}
