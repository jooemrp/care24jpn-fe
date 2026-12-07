import "server-only";

import { getPublicEntries } from "@/lib/bff";
import type { Lang } from "../lang/i18n";
import { japanDate, selectNotices, type NoticePlacement, type NoticeSelection } from "./notices-map";

/**
 * Today's announcements for one page. Dates are checked on every request (all
 * `[lang]` routes are dynamic), so a notice appears and disappears at midnight
 * Japan time with no deploy or scheduled job.
 *
 * Announcements are written in Japanese only, so other languages get none. A
 * failed read is reported in place and never takes the page down.
 */
export async function getNotices(placement: NoticePlacement, lang: Lang): Promise<NoticeSelection> {
  if (lang !== "ja") return { notices: [], diagnostics: [] };

  const result = await getPublicEntries("site-notice", lang);
  if (!result.success) {
    console.error(`[notices] ${result.error.code}: ${result.error.message}`);
    return { notices: [], diagnostics: [`site-notice (${result.error.code})`] };
  }
  return selectNotices(result.data, placement, japanDate(new Date()));
}
