/**
 * Money utils
 *
 * Money travels as integer paise (the backend's priceMinor). These helpers are the only place
 * that converts between paise and rupees, and they never use floating-point maths on the amount.
 * - formatPaise: 1234550 becomes "₹12,345.50" (Indian digit grouping).
 * - rupeesToPaise: "12345.5" becomes 1234550. It splits the text instead of parseFloat(x) * 100,
 *   which turns "1.005" into 100.49999. Expects text already checked by RUPEE_AMOUNT_PATTERN.
 * - paiseToRupees: 1234550 becomes "12345.50", for pre-filling a price input.
 */

const PAISE_PER_RUPEE = 100;
const PAISE_DIGITS = 2;

const rupeeFormatter = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' });

export function formatPaise(paise: number): string {
  const formatted = rupeeFormatter.format(paise / PAISE_PER_RUPEE);
  return formatted;
}

export function rupeesToPaise(rupees: string): number {
  const [whole, fraction = ''] = rupees.split('.');
  const paise = Number(whole) * PAISE_PER_RUPEE + Number(fraction.padEnd(PAISE_DIGITS, '0'));
  return paise;
}

export function paiseToRupees(paise: number): string {
  const whole = Math.floor(paise / PAISE_PER_RUPEE);
  const fraction = String(paise % PAISE_PER_RUPEE).padStart(PAISE_DIGITS, '0');
  const rupees = `${whole}.${fraction}`;
  return rupees;
}

export const RUPEE_AMOUNT_PATTERN = /^\d+(\.\d{1,2})?$/;
