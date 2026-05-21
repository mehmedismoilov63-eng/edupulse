/**
 * Uzbek mobile phone utilities.
 *
 * Wire format (sent to API): "+998901234567" — country code + 9 digits, no spaces.
 * Display format (in input):   "90 123 45 67" — 2-3-2-2 grouping after locked "+998" prefix.
 *
 * The backend's `normalizePhone()` in auth.service accepts +998..., 998...,
 * or just 9 digits, but we standardize to the canonical "+998XXXXXXXXX" wire
 * form here for clarity.
 */

export const UZ_COUNTRY_CODE = '+998';

/**
 * Strip any non-digit, cap at 9 (Uzbek mobile body length).
 */
export function digitsOnly(raw: string): string {
  return raw.replace(/\D/g, '').slice(0, 9);
}

/**
 * Format a 9-digit string as "AB CDE FG HI". Partial input is supported —
 * groups appear as the user types.
 */
export function formatPhoneDisplay(digits: string): string {
  const d = digitsOnly(digits);
  const parts: string[] = [];
  if (d.length > 0) parts.push(d.slice(0, 2));
  if (d.length > 2) parts.push(d.slice(2, 5));
  if (d.length > 5) parts.push(d.slice(5, 7));
  if (d.length > 7) parts.push(d.slice(7, 9));
  return parts.join(' ');
}

/**
 * Convert input value (possibly with spaces) to the wire format "+998..."
 * Returns null if the body is not exactly 9 digits.
 */
export function toWireFormat(input: string): string | null {
  const d = digitsOnly(input);
  if (d.length !== 9) return null;
  return UZ_COUNTRY_CODE + d;
}

/**
 * True when 9 digits have been entered.
 */
export function isPhoneComplete(input: string): boolean {
  return digitsOnly(input).length === 9;
}
