import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const projectRoot = new URL("../", import.meta.url);

test("build output contains the OpsPulse application shell", async () => {
  const html = await readFile(new URL("dist/index.html", projectRoot), "utf8");
  assert.match(html, /<title>OpsPulse/);
  assert.match(html, /<div id="root"><\/div>/);
  assert.match(html, /assets\/.*\.js/);
  assert.match(html, /assets\/.*\.css/);
});

test("source includes the required operational states", async () => {
  const source = await readFile(new URL("src/OpsPulseDashboard.tsx", projectRoot), "utf8");
  assert.match(source, /Operational overview/);
  assert.match(source, /Priority cases/);
  assert.match(source, /Loading state/);
  assert.match(source, /Empty state/);
  assert.match(source, /Error state/);
  assert.match(source, /Requires Billing Admin permission/);
});
