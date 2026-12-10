/** Pure date helpers for subscription delivery dates. No database access. */

/**
 * Adds months without letting a short month roll the date forward.
 * 31 January plus one month is 28 or 29 February, not 3 March.
 */
export function addMonthsClamped(date: Date, months: number) {
  const day = date.getUTCDate();
  const target = new Date(date.getTime());
  target.setUTCDate(1);
  target.setUTCMonth(target.getUTCMonth() + months);
  const lastDay = new Date(
    Date.UTC(target.getUTCFullYear(), target.getUTCMonth() + 1, 0),
  ).getUTCDate();
  target.setUTCDate(Math.min(day, lastDay));
  return target;
}

export function nextDeliveryFrom(date: Date, intervalMonths: number) {
  return addMonthsClamped(date, intervalMonths);
}
