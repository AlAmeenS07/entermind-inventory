// Money travels as integer paise (backend priceMinor). These helpers are the only place that
// converts between paise and rupees, and they never use floating-point maths on the amount.

const PAISE_PER_RUPEE = 100;
const PAISE_DIGITS = 2;

const rupeeFormatter = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' });

// 1234550 -> "₹12,345.50" (Indian digit grouping).
export function formatPaise(paise: number): string {
  const formatted = rupeeFormatter.format(paise / PAISE_PER_RUPEE);
  return formatted;
}

// "12345.5" -> 1234550. Splits the text instead of `parseFloat(x) * 100`, which turns "1.005" into
// 100.49999. Expects text already checked by RUPEE_AMOUNT_PATTERN.
export function rupeesToPaise(rupees: string): number {
  const [whole, fraction = ''] = rupees.split('.');
  const paise = Number(whole) * PAISE_PER_RUPEE + Number(fraction.padEnd(PAISE_DIGITS, '0'));
  return paise;
}

// 1234550 -> "12345.50", for pre-filling a price input.
export function paiseToRupees(paise: number): string {
  const whole = Math.floor(paise / PAISE_PER_RUPEE);
  const fraction = String(paise % PAISE_PER_RUPEE).padStart(PAISE_DIGITS, '0');
  const rupees = `${whole}.${fraction}`;
  return rupees;
}

// Whole rupees with up to 2 decimals: "100", "100.5", "100.50".
export const RUPEE_AMOUNT_PATTERN = /^\d+(\.\d{1,2})?$/;
