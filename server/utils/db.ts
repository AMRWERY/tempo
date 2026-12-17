import { serverSupabaseClient, serverSupabaseUser } from "#supabase/server";
import type { H3Event } from "h3";
import type { ApiErrorCode } from "#shared/types";
import type { Database } from "#shared/types/database.types";

/** Signed-in user's Supabase client. Row Level Security applies, so queries only ever see the caller's rows. */
export async function requireDb(event: H3Event) {
  const user = await serverSupabaseUser(event);
  if (!user) throw createError({ statusCode: 401, statusMessage: "Unauthorized" });
  return serverSupabaseClient<Database>(event);
}

const fail = (statusCode: number, code: ApiErrorCode, message: string) =>
  createError({ statusCode, statusMessage: message, data: { code } });

interface DbError {
  code?: string;
  message?: string;
}

/** Turn a Postgres/PostgREST error into a safe API error with a machine-readable code. */
export function dbError(error: DbError): never {
  if (error.message?.includes("insufficient_balance")) throw fail(409, "insufficient_balance", "Insufficient balance");
  if (error.message?.includes("not_found") || error.code === "P0002") throw fail(404, "not_found", "Not found");
  if (error.code === "23505") {
    const already = error.message?.includes("transactions_one_reversal_key");
    throw fail(409, already ? "already_corrected" : "duplicate", already ? "Already corrected" : "Duplicate");
  }
  if (error.message?.includes("invalid")) throw fail(400, "invalid", "Invalid request");
  console.error("[db]", error.code, error.message);
  throw fail(500, "unknown", "Something went wrong");
}

/** Unwrap a Supabase result (a row is expected) or throw the mapped API error. */
export function unwrap<D>(result: { data: D; error: DbError | null }): NonNullable<D> {
  if (result.error) dbError(result.error);
  return result.data as NonNullable<D>;
}

/** Like unwrap, but "no row" is a valid answer (maybeSingle). */
export function unwrapMaybe<D>(result: { data: D; error: DbError | null }): D {
  if (result.error) dbError(result.error);
  return result.data;
}
