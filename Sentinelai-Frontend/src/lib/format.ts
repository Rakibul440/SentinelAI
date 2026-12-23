import { formatDistanceToNow, format } from 'date-fns';

export function timeAgo(value: string) {
  try {
    return formatDistanceToNow(new Date(value), { addSuffix: true });
  } catch {
    return '—';
  }
}
export function dateTime(value: string) {
  try {
    return format(new Date(value), 'dd MMM yyyy, HH:mm:ss');
  } catch {
    return '—';
  }
}
export function number(value: number) {
  return new Intl.NumberFormat('en-IN').format(value);
}
export function bytes(value: number) {
  if (value < 1024) return `${value} B`;
  if (value < 1024 * 1024) return `${(value / 1024).toFixed(1)} KB`;
  return `${(value / (1024 * 1024)).toFixed(1)} MB`;
}
export function safeText(value: string, max = 180) {
  return value
    .replace(/[\u0000-\u001F\u007F]/g, '')
    .trim()
    .slice(0, max);
}
export function initials(value: string) {
  return value
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');
}
