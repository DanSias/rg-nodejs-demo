import type { HostedPageParams } from "./types";

/**
 * Field order follows the vendor reference implementation's example ordering.
 * Only fields present in the params are included — undefined/empty fields
 * are omitted so they don't affect the hash.
 *
 * The `secret` field is NEVER part of HostedPageParams; it is appended
 * separately during hashing so the params object stays secret-free.
 */
const FIELD_ORDER: Array<keyof HostedPageParams> = [
  "time",
  "id",
  "merch",
  "amount",
  "invoice",
  "fname",
  "lname",
  "email",
  "address",
  "city",
  "state",
  "zip",
  "country",
  "method",
  "purchase",
  "storeCard",
  "recurring",
  "successUrl",
  "failUrl",
];

/**
 * Returns an ordered array of [key, value] pairs for all fields that are
 * present and non-empty.  This is the single source of truth for both the
 * hash input and the query string.
 */
export function canonicalize(params: HostedPageParams): Array<[string, string]> {
  const pairs: Array<[string, string]> = [];

  for (const field of FIELD_ORDER) {
    const val = params[field];
    if (val !== undefined && val !== "") {
      pairs.push([field, String(val)]);
    }
  }

  return pairs;
}
