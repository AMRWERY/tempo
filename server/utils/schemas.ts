import { z } from "zod";

const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "date");
const hhmm = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "time");
const amount2dp = z.number().refine((n) => Math.round(n * 100) / 100 === n, "two decimals");

export const overtimeInputSchema = z
  .object({
    date: isoDate,
    method: z.enum(["range", "manual"]),
    start: hhmm.optional(),
    end: hhmm.optional(),
    overnight: z.boolean().optional(),
    breakMin: z.number().int().min(0),
    duration: z.number().int().min(1).max(24 * 60 * 31),
    notes: z.string().trim().max(300),
  })
  .refine((v) => v.method === "manual" || (v.start && v.end), "range needs start and end");

export const overtimeMovementSchema = z.object({
  kind: z.enum(["use", "adjust"]),
  date: isoDate,
  minutes: z.number().int().refine((n) => n !== 0, "non-zero"),
  note: z.string().trim().max(300),
});

export const leaveTypeCreateSchema = z.object({
  name: z.string().trim().min(1).max(40),
  unit: z.enum(["days", "hours"]),
  description: z.string().trim().max(80),
  color: z.enum(["none", "primary", "positive", "warning", "danger", "info"]),
  opening: amount2dp.refine((n) => n >= 0, "non-negative"),
});

export const leaveTypePatchSchema = leaveTypeCreateSchema.omit({ opening: true }).partial();

export const leaveMovementSchema = z.object({
  kind: z.enum(["add", "use", "adjust"]),
  date: isoDate,
  amount: amount2dp.refine((n) => n !== 0, "non-zero"),
  note: z.string().trim().max(300),
});

export const idParamSchema = z.object({ id: z.string().uuid() });
