import type { H3Event } from "h3";
import type { ZodType } from "zod";
import { idParamSchema } from "./schemas";

/** Validated JSON body, or a 400 (never leaks schema details). */
export async function bodyOf<T>(event: H3Event, schema: ZodType<T>): Promise<T> {
  const parsed = schema.safeParse(await readBody(event));
  if (!parsed.success) throw createError({ statusCode: 400, statusMessage: "Invalid request", data: { code: "invalid" } });
  return parsed.data;
}

export function idOf(event: H3Event): string {
  const parsed = idParamSchema.safeParse({ id: getRouterParam(event, "id") });
  if (!parsed.success) throw createError({ statusCode: 400, statusMessage: "Invalid id", data: { code: "invalid" } });
  return parsed.data.id;
}
