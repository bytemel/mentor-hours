import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { withMeta, metaFor, pageTarget } from "../lib/page.js";

const html = readFileSync(new URL("../public/index.html", import.meta.url), "utf8");

test("a board link gets the board's name in its title, preview and heading", () => {
  const out = withMeta(html, metaFor("b", "abc123", { title: "Cohort 4 office hours", host: "Hub team" }));
  assert.match(out, /<title>Book: Cohort 4 office hours<\/title>/);
  assert.match(out, /<meta property="og:title" content="Book: Cohort 4 office hours">/);
  assert.match(out, /<meta property="og:description" content="Run by Hub team\. Pick an open slot/);
  assert.match(out, /<meta property="og:url" content="https:\/\/mentor-hours.vercel.app\/b\/abc123">/);
  assert.match(out, /<link rel="canonical" href="https:\/\/mentor-hours.vercel.app\/b\/abc123">/);
  assert.match(out, /<h1 id="title">Cohort 4 office hours<\/h1>/);
  assert.doesNotMatch(out, /noindex/);
});

test("the manage page stays out of search", () => {
  assert.match(withMeta(html, metaFor("m", "abc123", { title: "X", host: "Y" })), /<title>Manage: X<\/title>[\s\S]*noindex/);
});

test("board names are escaped and never read as replacement patterns", () => {
  const out = withMeta(html, metaFor("b", "abc123", { title: `<b>"$1"</b> $&`, host: "<i>" }));
  assert.ok(!out.includes("<b>&quot;") && !out.includes('<b>"'));
  assert.match(out, /<title>Book: &lt;b&gt;&quot;\$1&quot;&lt;\/b&gt; \$&amp;<\/title>/);
  assert.match(out, /content="Run by &lt;i&gt;\./);
});

test("the page and slug come from the rewrite query or the path", () => {
  const v = ["b", "m"];
  assert.deepEqual(pageTarget("https://x.app/api/page?view=b&slug=Demo", v), { view: "b", slug: "demo" });
  assert.deepEqual(pageTarget("https://x.app/m/demo", v), { view: "m", slug: "demo" });
  assert.equal(pageTarget("https://x.app/api/page?view=r&slug=demo", v), null);
});
