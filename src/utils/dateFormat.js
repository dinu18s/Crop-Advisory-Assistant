/**
 * Parses SQLite UTC timestamps ("YYYY-MM-DD HH:MM:SS") or ISO strings into a Date object.
 */
export function parseUtcDate(value) {
  if (!value) return new Date();
  if (value instanceof Date) return value;
  const str = String(value).trim();
  // SQLite CURRENT_TIMESTAMP produces "YYYY-MM-DD HH:MM:SS" in UTC without timezone suffix
  if (/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/.test(str)) {
    return new Date(str.replace(' ', 'T') + 'Z');
  }
  return new Date(str);
}

export function formatLocalTime(value) {
  const d = parseUtcDate(value);
  return Number.isNaN(d.getTime()) ? '' : d.toLocaleTimeString();
}

export function formatLocalDateTime(value) {
  const d = parseUtcDate(value);
  return Number.isNaN(d.getTime()) ? '' : d.toLocaleString();
}
