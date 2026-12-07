import test from "node:test";
import assert from "node:assert/strict";
import { japanDate, selectNotices } from "./notices-map.ts";
import type { RawEntry } from "./types";

const holiday = {
  title: "【年末年始休業のお知らせ】",
  body: "サービスを停止させていただきます。",
  start_date: "2026-12-08",
  end_date: "2027-01-03",
  show_on_home: true,
  show_on_contact: true,
};

function entry(data: unknown, slug = "year-end-2026", position = 0): RawEntry {
  return { id: slug, slug, status: "published", position, data };
}

const shown = { slug: "year-end-2026", title: holiday.title, body: holiday.body };

test("japanDate rolls over at midnight in Tokyo, not in UTC", () => {
  assert.equal(japanDate(new Date("2027-01-03T14:59:59Z")), "2027-01-03");
  assert.equal(japanDate(new Date("2027-01-03T15:00:00Z")), "2027-01-04");
});

test("shows a notice from its start date through its end date, both inclusive", () => {
  for (const today of ["2026-12-08", "2026-12-29", "2027-01-03"]) {
    assert.deepEqual(selectNotices([entry(holiday)], "home", today), { notices: [shown], diagnostics: [] });
  }
});

test("hides a notice before its start date and after its end date", () => {
  for (const today of ["2026-12-07", "2027-01-04"]) {
    assert.deepEqual(selectNotices([entry(holiday)], "home", today), { notices: [], diagnostics: [] });
  }
});

test("shows a notice only on the pages switched on for it", () => {
  const data = { ...holiday, show_on_home: false };
  assert.deepEqual(selectNotices([entry(data)], "home", "2026-12-29").notices, []);
  assert.deepEqual(selectNotices([entry(data)], "contact", "2026-12-29").notices, [shown]);
});

test("accepts entry data delivered as a JSON string", () => {
  assert.deepEqual(selectNotices([entry(JSON.stringify(holiday))], "home", "2026-12-29").notices, [shown]);
});

test("orders several active notices by their position", () => {
  const result = selectNotices(
    [entry(holiday, "second", 2), entry(holiday, "first", 1)],
    "home",
    "2026-12-29",
  );
  assert.deepEqual(result.notices.map((notice) => notice.slug), ["first", "second"]);
});

test("allows a notice without a title", () => {
  const { notices } = selectNotices([entry({ ...holiday, title: "" })], "home", "2026-12-29");
  assert.equal(notices[0]?.title, "");
});

test("names the broken field and keeps the other notices", () => {
  const cases: [Record<string, unknown>, string][] = [
    [{ ...holiday, start_date: undefined }, "site-notice/broken.start_date"],
    [{ ...holiday, end_date: "2027/01/03" }, "site-notice/broken.end_date"],
    [{ ...holiday, end_date: "2027-02-30" }, "site-notice/broken.end_date"],
    [{ ...holiday, end_date: "2026-12-01" }, "site-notice/broken.end_date"],
    [{ ...holiday, body: "  " }, "site-notice/broken.body"],
  ];
  for (const [data, path] of cases) {
    const result = selectNotices([entry(data, "broken"), entry(holiday)], "home", "2026-12-29");
    assert.deepEqual(result.diagnostics, [path]);
    assert.deepEqual(result.notices, [shown]);
  }
});

test("reports entry data that is not a field object", () => {
  assert.deepEqual(selectNotices([entry("nope", "broken")], "home", "2026-12-29"), {
    notices: [],
    diagnostics: ["site-notice/broken.data"],
  });
});

test("stays silent about a broken body once the notice is out of its dates", () => {
  assert.deepEqual(selectNotices([entry({ ...holiday, body: "" })], "home", "2027-01-04").diagnostics, []);
});
