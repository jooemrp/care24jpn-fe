/** Create the `site-notice` content type and the 2026 year-end holiday notice.
 * Run manually, before deploying the site code that reads the type:
 * node --import tsx scripts/atlas/seed-notice.ts
 * Safe to rerun: an existing entry belongs to editors and is left untouched.
 * Later notices are written in the dashboard, not here. */
import {
  createScriptManagementClient,
  ensureContentType,
  ensureContentTypeField,
  getEntryDetail,
  requireAtlasEnv,
} from "./lib";
import { CONTENT_TYPES } from "./schema";

export const YEAR_END_NOTICE = {
  slug: "year-end-2026",
  data: {
    start_date: "2026-12-07",
    // Last day shown: the notice is gone from 00:00 on 4 January, Japan time.
    end_date: "2027-01-03",
    show_on_home: true,
    show_on_contact: true,
  },
  translations: {
    ja: {
      data: {
        title: "【年末年始休業のお知らせ】",
        body: "誠に勝手ながら、2026年12月29日（火）から2027年1月3日（日）の間、サービスを停止させていただきます。 年始休業期間のお問い合わせにつきましては1月4日以降の回答となりますので、ご了承のほどよろしくお願いいたします。",
      },
    },
  },
};

type NoticeWriter = {
  create: (input: typeof YEAR_END_NOTICE) => Promise<unknown>;
  publish: (slug: string) => Promise<unknown>;
};

export async function ensureNotice(
  writer: NoticeWriter,
  readEntry: (slug: string) => Promise<object | null>,
): Promise<"created" | "exists"> {
  if (await readEntry(YEAR_END_NOTICE.slug)) return "exists";
  await writer.create(YEAR_END_NOTICE);
  await writer.publish(YEAR_END_NOTICE.slug);
  return "created";
}

async function main(): Promise<void> {
  const env = requireAtlasEnv();
  const spec = CONTENT_TYPES.find((type) => type.slug === "site_notice");
  if (!spec) throw new Error("site_notice is missing from schema.ts.");

  const { value: contentType } = await ensureContentType(env, {
    name: spec.name,
    slug: spec.slug,
    is_block: spec.is_block,
    orderable: spec.orderable ?? false,
  });
  for (const field of spec.fields) {
    await ensureContentTypeField(env, contentType.slug, field, contentType.fields);
  }
  console.log(`= content type ${contentType.slug}`);

  const client = await createScriptManagementClient(30_000);
  const result = await ensureNotice(client.entries(contentType.slug), (slug) =>
    getEntryDetail(env, contentType.slug, slug),
  );
  console.log(
    result === "created"
      ? `+ entry ${YEAR_END_NOTICE.slug} (published)`
      : `= entry ${YEAR_END_NOTICE.slug} already exists — check its status in the dashboard`,
  );
}

if (require.main === module) main().catch((error) => {
  console.error("[atlas:seed-notice] failed:", error);
  process.exitCode = 1;
});
