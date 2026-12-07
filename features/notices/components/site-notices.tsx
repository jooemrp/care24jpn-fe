import { CmsContractNotice } from "@/components/cms/CmsContractNotice";
import { PhraseText } from "@/components/PhraseText";
import type { NoticeSelection } from "@/features/cms/notices-map";

/**
 * Time-limited announcements from Atlas. Renders nothing at all, wrapper
 * included, when there is nothing to announce, so a page keeps its normal
 * spacing for most of the year.
 */
export function SiteNotices({
  selection,
  className,
}: {
  selection: NoticeSelection;
  className?: string;
}) {
  const { notices, diagnostics } = selection;
  if (notices.length === 0 && diagnostics.length === 0) return null;

  return (
    <div className={className}>
      <div className="flex flex-col gap-4">
        {notices.map((notice) => (
          <aside
            key={notice.slug}
            data-site-notice={notice.slug}
            className="rounded-2xl border border-primary/30 bg-primary-light px-4 py-5 sm:px-6"
          >
            {notice.title && (
              <p className="mb-2 font-bold text-heading">
                <PhraseText text={notice.title} />
              </p>
            )}
            <p className="whitespace-pre-line text-sm leading-relaxed text-body md:text-base">
              <PhraseText text={notice.body} />
            </p>
          </aside>
        ))}
        {diagnostics.map((diagnostic) => (
          <CmsContractNotice key={diagnostic} details={diagnostic} />
        ))}
      </div>
    </div>
  );
}
