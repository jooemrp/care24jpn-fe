import test from "node:test";
import assert from "node:assert/strict";
import { ensureNotice, YEAR_END_NOTICE } from "./seed-notice";

function fakeWriter() {
  const calls: string[] = [];
  return {
    calls,
    create: async (input: { slug: string }) => {
      calls.push(`create ${input.slug}`);
      return { status: "draft" };
    },
    publish: async (slug: string) => {
      calls.push(`publish ${slug}`);
    },
  };
}

test("creates and publishes the notice when it does not exist yet", async () => {
  const writer = fakeWriter();
  assert.equal(await ensureNotice(writer, async () => null), "created");
  assert.deepEqual(writer.calls, ["create year-end-2026", "publish year-end-2026"]);
});

test("never overwrites or republishes a notice an editor already owns", async () => {
  const writer = fakeWriter();
  assert.equal(await ensureNotice(writer, async () => ({})), "exists");
  assert.deepEqual(writer.calls, []);
});

test("carries the client's wording unbroken and ends on the last closed day", () => {
  assert.ok(YEAR_END_NOTICE.translations.ja.data.body.includes("サービスを停止させていただきます。"));
  assert.doesNotMatch(YEAR_END_NOTICE.translations.ja.data.body, /\n/);
  assert.equal(YEAR_END_NOTICE.data.end_date, "2027-01-03");
});
