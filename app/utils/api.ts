import type { ApiErrorCode } from "#shared/types";

/** Reason code from a failed `$fetch` call to our server routes. */
export const apiErrorCode = (e: unknown): ApiErrorCode =>
  ((e as { data?: { data?: { code?: ApiErrorCode } } })?.data?.data?.code) ?? "unknown";
