import test from "node:test";
import assert from "node:assert/strict";
import { renderToStaticMarkup } from "react-dom/server";
import { SiteNotices } from "./site-notices";

const notice = { slug: "year-end", title: "【年末年始休業のお知らせ】", body: "停止させていただきます。" };
const visibleText = (html: string) => html.replace(/<[^>]*>/g, "");

test("renders nothing when there is no notice and no diagnostic", () => {
  assert.equal(renderToStaticMarkup(<SiteNotices selection={{ notices: [], diagnostics: [] }} />), "");
});

test("renders the CMS title and body unchanged", () => {
  const html = renderToStaticMarkup(<SiteNotices selection={{ notices: [notice], diagnostics: [] }} />);
  assert.ok(visibleText(html).includes(notice.title));
  assert.ok(visibleText(html).includes(notice.body));
  assert.match(html, /data-site-notice="year-end"/);
});

test("shows the field path of a broken notice", () => {
  const html = renderToStaticMarkup(
    <SiteNotices selection={{ notices: [], diagnostics: ["site-notice/year-end.end_date"] }} />,
  );
  assert.ok(visibleText(html).includes("site-notice/year-end.end_date"));
});
