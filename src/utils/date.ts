/**
 * Date and streak helper module boundary.
 * Pure date formatting and streak calculation utilities will be implemented in Phase 2.
 */

/**
 * Formats a Date instance as a local `YYYY-MM-DD` calendar key.
 */
export function toLocalDateKey(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}
