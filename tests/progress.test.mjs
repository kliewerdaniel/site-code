/**
 * Tests for the local progress store (src/lib/progress-core.ts).
 *
 * Progress is a local enhancement: the store must never break a page, and a
 * corrupt value must degrade to empty rather than throw. Run:
 *   node --test tests/progress.test.mjs   (or `npm test`)
 */

import test from "node:test";
import assert from "node:assert/strict";

import {
  PROGRESS_STORAGE_KEY,
  parseProgress,
  serializeProgress,
  toggleProgress,
  completedCount,
} from "../src/lib/progress-core.ts";

test("storage key is namespaced to the site", () => {
  assert.equal(PROGRESS_STORAGE_KEY, "dk-learn-progress");
});

test("parseProgress: null, empty, and malformed values degrade to empty", () => {
  assert.deepEqual(parseProgress(null), []);
  assert.deepEqual(parseProgress(""), []);
  assert.deepEqual(parseProgress("not json"), []);
  assert.deepEqual(parseProgress('{"a":1}'), [], "non-array degrades to empty");
  assert.deepEqual(parseProgress('["CS-001", 42, null, ""]'), ["CS-001"], "non-strings dropped");
});

test("parseProgress: a valid list round-trips", () => {
  assert.deepEqual(parseProgress('["CS-001","CS-002"]'), ["CS-001", "CS-002"]);
});

test("serializeProgress: dedupes and keeps insertion order", () => {
  assert.equal(serializeProgress(["CS-002", "CS-001", "CS-002"]), '["CS-002","CS-001"]');
});

test("toggleProgress: adds when absent, removes when present", () => {
  assert.deepEqual(toggleProgress([], "CS-001"), ["CS-001"]);
  assert.deepEqual(toggleProgress(["CS-001", "CS-002"], "CS-001"), ["CS-002"]);
  assert.deepEqual(toggleProgress(["CS-001"], "CS-003"), ["CS-001", "CS-003"]);
});

test("completedCount: counts only ids in the given episode set", () => {
  assert.equal(completedCount(["CS-001", "CS-999"], ["CS-001", "CS-002"]), 1);
  assert.equal(completedCount([], ["CS-001", "CS-002"]), 0);
  assert.equal(completedCount(["CS-001", "CS-002"], ["CS-001", "CS-002"]), 2);
});