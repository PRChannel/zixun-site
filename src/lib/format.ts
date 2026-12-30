/** 统一时区，避免 UTC 造成发布日期错位一天 */
const TZ = 'Asia/Shanghai';

const fullFmt = new Intl.DateTimeFormat('zh-CN', {
  year: 'numeric',
  month: 'long',
  day: 'numeric',
  timeZone: TZ,
});

const shortFmt = new Intl.DateTimeFormat('zh-CN', {
  month: '2-digit',
  day: '2-digit',
  timeZone: TZ,
});

const weekdayFmt = new Intl.DateTimeFormat('zh-CN', {
  year: 'numeric',
  month: 'long',
  day: 'numeric',
  weekday: 'long',
  timeZone: TZ,
});

/** 2026年12月29日 */
export function formatDate(date: Date): string {
  return fullFmt.format(date);
}

/** 报头用：2026年12月29日星期二 */
export function formatMasthead(date: Date): string {
  return weekdayFmt.format(date);
}

/** 12/29 */
export function formatShort(date: Date): string {
  return shortFmt.format(date);
}

const timeFmt = new Intl.DateTimeFormat('zh-CN', {
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
  timeZone: TZ,
});

/** 15:02，用于即时新闻流 */
export function formatTime(date: Date): string {
  return timeFmt.format(date);
}

/** 机器可读：2026-12-29 */
export function isoDate(date: Date): string {
  return new Intl.DateTimeFormat('en-CA', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    timeZone: TZ,
  }).format(date);
}

/** 带时区的完整 ISO 8601，用于 schema 的 datePublished */
export function isoDateTime(date: Date): string {
  return date.toISOString();
}

export function yearOf(date: Date): string {
  return new Intl.DateTimeFormat('en-CA', { year: 'numeric', timeZone: TZ }).format(
    date,
  );
}
