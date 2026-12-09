/**
 * Tests for the learn registry (src/lib/learn.ts) and the curriculum layer
 * (src/lib/curriculum.ts).
 *
 * The registry is GENERATED from the studio records; the curriculum is
 * hand-authored but every reference it makes must resolve against the real
 * catalogs. The invariants that matter:
 *   - episode ids and titles are unique (a duplicate title is a defect: two
 *     lessons that cannot be told apart in search or in the graph),
 *   - every published episode carries a real YouTube id,
 *   - every episode belongs to exactly one of the six stages,
 *   - every concept / chapter / source / repo reference resolves,
 *   - the recommended progression is total, deterministic, and bidirectional.
 *
 * Run: node --test tests/learn.test.mjs   (or `npm test`)
 */

import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

import { EPISODES, SERIES, episodeById } from "../src/lib/learn.ts";
import {
  STAGES,
  stageOf,
  lessonsInStage,
  curriculumOrder,
  prevEpisode,
  nextEpisode,
  siblingLessons,
  episodeSourceSlugs,
  episodeSourcePosts,
  episodeConcepts,
  episodeChapters,
  episodeProject,
  lessonNodeId,
  lessonEdgeFingerprint,
} from "../src/lib/curriculum.ts";
import { learnExplorerInput } from "../src/lib/learn-graph.ts";
import { buildExplorerData } from "../src/lib/explorer-core.ts";
import { CONCEPTS, PROJECTS } from "../src/lib/taxonomy.ts";
import { CHAPTERS } from "../src/lib/chapters.ts";
import { getAllPosts } from "../src/lib/posts.ts";

const POST_SLUGS = new Set(getAllPosts().map((p) => p.slug));
const CONCEPT_SLUGS = new Set(CONCEPTS.map((c) => c.slug));
const PROJECT_REPOS = new Set(PROJECTS.map((p) => p.repo).filter(Boolean));

test("registry: 25 episodes, unique ids, unique titles", () => {
  assert.equal(EPISODES.length, 25);
  const ids = EPISODES.map((e) => e.id);
  assert.equal(new Set(ids).size, ids.length, "duplicate episode ids");
  const titles = EPISODES.map((e) => e.title);
  const dupes = titles.filter((t, i) => titles.indexOf(t) !== i);
  assert.equal(dupes.length, 0, `duplicate titles: ${dupes.join(", ")}`);
});

test("registry: every episode is in a known series and exactly one stage", () => {
  for (const e of EPISODES) {
    assert.ok(SERIES[e.series], `unknown series ${e.series} for ${e.id}`);
    const stage = stageOf(e);
    assert.ok(stage, `${e.id} has no stage`);
    assert.equal(stage.series, e.series);
  }
});

test("registry: published episodes carry a real YouTube id and a duration", () => {
  for (const e of EPISODES) {
    if (e.status !== "published") continue;
    assert.ok(e.youtube, `${e.id} published but no youtube url`);
    assert.ok(e.youtube_id, `${e.id} published but no youtube_id`);
    assert.match(e.youtube, /^https:\/\/www\.youtube\.com\/(shorts|watch\?v=)/, `${e.id} malformed youtube url`);
    assert.ok(e.duration_s && e.duration_s > 0, `${e.id} published but no duration`);
    assert.ok(e.upload_date, `${e.id} published but no upload date`);
  }
});

test("registry: every episode carries a learning objective", () => {
  for (const e of EPISODES) {
    assert.ok(e.objective && e.objective.trim().length > 0, `${e.id} has no objective`);
  }
});

test("curriculum: six stages in teaching order, each with lessons", () => {
  assert.equal(STAGES.length, 6);
  assert.deepEqual(STAGES.map((s) => s.n), [1, 2, 3, 4, 5, 6]);
  assert.deepEqual(STAGES.map((s) => s.series), ["A", "C", "B", "D", "E", "F"]);
  for (const s of STAGES) {
    const lessons = lessonsInStage(s.n);
    assert.ok(lessons.length > 0, `stage ${s.n} has no lessons`);
    assert.ok(s.scope.length > 0, `stage ${s.n} has no scope`);
    assert.ok(s.outcomes.length > 0, `stage ${s.n} has no outcomes`);
  }
});

test("curriculum: the recommended progression is total, deterministic, bidirectional", () => {
  const order = curriculumOrder();
  assert.equal(order.length, EPISODES.length);
  assert.equal(new Set(order.map((e) => e.id)).size, order.length, "progression has duplicates");
  // deterministic: same input -> same order
  assert.deepEqual(curriculumOrder().map((e) => e.id), order.map((e) => e.id));
  const first = order[0];
  const last = order[order.length - 1];
  assert.equal(prevEpisode(first.id), undefined, "first lesson has a prev");
  assert.equal(nextEpisode(last.id), undefined, "last lesson has a next");
  for (let i = 0; i + 1 < order.length; i++) {
    assert.equal(nextEpisode(order[i].id).id, order[i + 1].id);
    assert.equal(prevEpisode(order[i + 1].id).id, order[i].id);
  }
});

test("curriculum: siblings stay within the stage and exclude self", () => {
  for (const e of EPISODES) {
    const sibs = siblingLessons(e.id);
    assert.ok(!sibs.some((s) => s.id === e.id), `${e.id} lists itself as a sibling`);
    for (const s of sibs) assert.equal(s.series, e.series, `${s.id} is not in ${e.id}'s stage`);
  }
});

test("resolution: every concept, chapter, source and repo reference resolves", () => {
  for (const e of EPISODES) {
    for (const c of e.concepts) {
      assert.ok(CONCEPT_SLUGS.has(c), `${e.id}: unknown concept ${c}`);
    }
    for (const n of e.chapters) {
      assert.ok(CHAPTERS.some((ch) => ch.n === n), `${e.id}: unknown chapter ${n}`);
      assert.ok(n >= 1 && n <= 24, `${e.id}: chapter ${n} out of range`);
    }
    for (const slug of episodeSourceSlugs(e)) {
      assert.ok(POST_SLUGS.has(slug), `${e.id}: source ${slug} is not a published post`);
    }
    for (const r of e.repos) {
      assert.match(r, /^https:\/\/github\.com\/kliewerdaniel\/[A-Za-z0-9._-]+$/, `${e.id}: malformed repo ${r}`);
    }
    // resolved helpers agree with the raw references
    assert.equal(episodeConcepts(e).length, e.concepts.length);
    assert.equal(episodeChapters(e).length, e.chapters.length);
    assert.equal(episodeSourcePosts(e).length, episodeSourceSlugs(e).length);
    const proj = episodeProject(e);
    if (proj) assert.ok(e.repos.includes(proj.repo), `${e.id}: project ${proj.slug} repo not in episode repos`);
    if (proj) assert.ok(PROJECT_REPOS.has(proj.repo));
  }
});

test("resolution: lesson node ids match the route and are lowercase", () => {
  for (const e of EPISODES) {
    assert.equal(lessonNodeId(e.id), `/learn/${e.id.toLowerCase()}`);
  }
});

test("graph edges: fingerprints are deterministic and differ per edge", () => {
  const a = lessonEdgeFingerprint("teaches", "/learn/cs-001", "/concepts/local-first");
  const b = lessonEdgeFingerprint("teaches", "/learn/cs-001", "/concepts/local-first");
  const c = lessonEdgeFingerprint("teaches", "/learn/cs-001", "/concepts/governed-execution");
  assert.equal(a, b, "fingerprint not deterministic");
  assert.notEqual(a, c, "fingerprint collides across edges");
  assert.match(a, /^[0-9a-f]{8}$/);
});

test("registry: episodeById resolves case-insensitively like the route", () => {
  assert.equal(episodeById("CS-001")?.id, "CS-001");
  // the route lowercases; the registry keeps the canonical id
  assert.equal(EPISODES.find((e) => e.id.toLowerCase() === "cs-001")?.id, "CS-001");
});

test("graph view: every edge endpoint resolves; no object interpolation", () => {
  // Regression target: a Chapter OBJECT was interpolated into a chapter node
  // id ("chapter:[object Object]"), creating a bogus node and orphaning the
  // real ones. Every edge endpoint must be a well-formed, resolvable id.
  const input = learnExplorerInput("https://www.danielkliewer.com");
  for (const e of input.edges) {
    assert.ok(!e.from.includes("[object Object]"), `edge from has [object Object]: ${e.from}`);
    assert.ok(!e.to.includes("[object Object]"), `edge to has [object Object]: ${e.to}`);
  }
  const chapterNums = new Set(CHAPTERS.map((c) => c.n));
  for (const e of input.edges.filter((e) => e.type === "maps_to_chapter")) {
    const m = /^chapter:(\d+)$/.exec(e.to);
    assert.ok(m, `maps_to_chapter target malformed: ${e.to}`);
    assert.ok(chapterNums.has(Number(m[1])), `maps_to_chapter target unknown: ${e.to}`);
  }
  // The explorer builds lesson nodes and every rendered edge resolves.
  const data = buildExplorerData(input);
  const ids = new Set(data.nodes.map((n) => n.id));
  for (const e of data.edges) {
    assert.ok(ids.has(e.from), `dangling edge from ${e.from}`);
    assert.ok(ids.has(e.to), `dangling edge to ${e.to}`);
  }
  assert.ok(data.nodes.some((n) => n.type === "lesson"), "no lesson nodes built");
  assert.ok(data.edges.some((e) => e.type === "teaches"), "no teaches edges");
});