/**
 * Masks a secret string, showing only the first 2 and last 2 characters.
 * e.g. "abcdefgh" -> "ab****gh"
 * Short values (< 5 chars) are fully masked.
 */
export function redact(value: string | undefined): string {
  if (!value) return "(missing)";
  if (value.length < 5) return "****";
  return `${value.slice(0, 2)}${"*".repeat(value.length - 4)}${value.slice(-2)}`;
}

/**
 * Returns "(set)" if a value is present, "(missing)" if not.
 * Use when the actual value must never be shown at all.
 */
export function presence(value: string | undefined): string {
  return value ? "(set)" : "(missing)";
}
