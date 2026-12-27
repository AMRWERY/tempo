/** Shape of the Supabase schema (see supabase/migrations). Kept by hand; regenerate with `supabase gen types` if the schema grows. */
export type LeaveTypeRow = {
  id: string;
  user_id: string;
  name: string;
  unit: "days" | "hours";
  description: string;
  color: string;
  created_at: string;
};

export type OvertimeEntryRow = {
  id: string;
  user_id: string;
  date: string;
  method: "range" | "manual";
  start_time: string | null;
  end_time: string | null;
  overnight: boolean;
  break_min: number;
  duration: number;
  notes: string;
  created_at: string;
  deleted_at: string | null;
};

export type TransactionRow = {
  id: string;
  user_id: string;
  ref: string;
  created_at: string;
  date: string;
  type: string;
  balance_key: string;
  amount: number;
  balance_before: number;
  balance_after: number;
  unit: "minutes" | "days" | "hours";
  leave_type_id: string | null;
  leave_type_name: string | null;
  source: string | null;
  entry_id: string | null;
  note: string | null;
  reversal_of: string | null;
};

export type HubstaffConnectionRow = {
  user_id: string;
  refresh_token: string;
  access_token: string | null;
  access_expires_at: string | null;
  updated_at: string;
};

type Insert<Row, Optional extends keyof Row> = Omit<Row, Optional> & Partial<Pick<Row, Optional>>;

export type Database = {
  public: {
    Tables: {
      leave_types: {
        Row: LeaveTypeRow;
        Insert: Insert<LeaveTypeRow, "id" | "user_id" | "description" | "color" | "created_at">;
        Update: Partial<Pick<LeaveTypeRow, "name" | "unit" | "description" | "color">>;
        Relationships: [];
      };
      overtime_entries: {
        Row: OvertimeEntryRow;
        Insert: Insert<OvertimeEntryRow, "id" | "user_id" | "start_time" | "end_time" | "overnight" | "break_min" | "notes" | "created_at" | "deleted_at">;
        Update: Partial<OvertimeEntryRow>;
        Relationships: [];
      };
      hubstaff_connections: {
        Row: HubstaffConnectionRow;
        Insert: Insert<HubstaffConnectionRow, "user_id" | "access_token" | "access_expires_at" | "updated_at">;
        Update: Partial<HubstaffConnectionRow>;
        Relationships: [];
      };
      transactions: {
        Row: TransactionRow;
        Insert: Insert<
          TransactionRow,
          "id" | "user_id" | "ref" | "created_at" | "balance_before" | "balance_after" | "leave_type_id" | "leave_type_name" | "source" | "entry_id" | "note" | "reversal_of"
        >;
        Update: never;
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: {
      overtime_add: { Args: OvertimeRpcArgs; Returns: OvertimeEntryRow };
      overtime_update: { Args: OvertimeRpcArgs & { p_id: string }; Returns: OvertimeEntryRow };
      overtime_remove: { Args: { p_id: string }; Returns: void };
      leave_type_create: {
        Args: { p_name: string; p_unit: string; p_description: string; p_color: string; p_opening: number };
        Returns: LeaveTypeRow;
      };
      leave_taken_create: {
        Args: { p_name: string; p_description: string; p_color: string; p_start: string; p_end: string; p_days: number };
        Returns: LeaveTypeRow;
      };
      correct_transaction: { Args: { p_id: string }; Returns: TransactionRow };
    };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};

export type OvertimeRpcArgs = {
  p_date: string;
  p_method: string;
  p_start: string | null;
  p_end: string | null;
  p_overnight: boolean;
  p_break: number;
  p_duration: number;
  p_notes: string;
};
