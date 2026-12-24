export function getTodayISO(): string {
  return toLocalISO(new Date());
}

export function toLocalISO(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function parseLocalISO(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1, 12, 0, 0, 0);
}

export function addDaysISO(iso: string, days: number): string {
  const d = parseLocalISO(iso);
  d.setDate(d.getDate() + days);
  return toLocalISO(d);
}

export function diffDaysISO(startISO: string, endISO: string): number {
  const a = parseLocalISO(startISO);
  const b = parseLocalISO(endISO);
  const ms = b.getTime() - a.getTime();
  return Math.round(ms / (1000 * 60 * 60 * 24));
}

export function getWeekday(iso: string): number {
  return parseLocalISO(iso).getDay(); // 0 = Sun ... 6 = Sat
}

export function formatShortDate(iso: string): string {
  const d = parseLocalISO(iso);
  return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

export function formatFullDate(iso: string): string {
  const d = parseLocalISO(iso);
  return d.toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatMonthYear(year: number, monthIndex: number): string {
  const d = new Date(year, monthIndex, 1, 12, 0, 0);
  return d.toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
}

export function getDaysInMonth(year: number, monthIndex: number): number {
  return new Date(year, monthIndex + 1, 0).getDate();
}

export function getStartWeekdayOfMonth(year: number, monthIndex: number): number {
  return new Date(year, monthIndex, 1).getDay();
}

export function isSameMonth(iso: string, year: number, monthIndex: number): boolean {
  const d = parseLocalISO(iso);
  return d.getFullYear() === year && d.getMonth() === monthIndex;
}

export function getDayLabelShort(iso: string): string {
  const d = parseLocalISO(iso);
  return d.toLocaleDateString(undefined, { weekday: 'short' });
}
