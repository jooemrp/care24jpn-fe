/** Pure `site-notice` entry rules; no server runtime dependencies. */
import type { RawEntry } from "./types";

export type NoticePlacement = "home" | "contact";
export type Notice = { slug: string; title: string; body: string };
export type NoticeSelection = { notices: Notice[]; diagnostics: string[] };

/** Calendar date in Japan as `yyyy-MM-dd`, the format Atlas date fields store. */
export function japanDate(now: Date): string {
  // en-CA formats as yyyy-MM-dd, so dates compare correctly as strings.
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Tokyo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

function isDate(value: unknown): value is string {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(`${value}T00:00:00Z`);
  // Rejects dates that roll over, such as 2027-02-30.
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().startsWith(value);
}

function fields(data: unknown): Record<string, unknown> | null {
  let value = data;
  if (typeof value === "string") {
    try { value = JSON.parse(value); } catch { return null; }
  }
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  return value as Record<string, unknown>;
}

const text = (value: unknown): string => (typeof value === "string" ? value.trim() : "");

/**
 * The notices to show on one page today. A notice is visible from `start_date`
 * through `end_date`, both inclusive. A broken entry is reported by field path
 * and never hides the others.
 */
export function selectNotices(
  entries: readonly RawEntry[],
  placement: NoticePlacement,
  today: string,
): NoticeSelection {
  const notices: Notice[] = [];
  const diagnostics: string[] = [];

  for (const entry of [...entries].sort((a, b) => a.position - b.position)) {
    const report = (field: string) => diagnostics.push(`site-notice/${entry.slug}.${field}`);
    const data = fields(entry.data);
    if (!data) { report("data"); continue; }
    if (data[`show_on_${placement}`] !== true) continue;

    const { start_date: start, end_date: end } = data;
    if (!isDate(start)) { report("start_date"); continue; }
    if (!isDate(end) || end < start) { report("end_date"); continue; }
    if (today < start || today > end) continue;

    const body = text(data.body);
    if (!body) { report("body"); continue; }
    notices.push({ slug: entry.slug, title: text(data.title), body });
  }

  return { notices, diagnostics };
}
