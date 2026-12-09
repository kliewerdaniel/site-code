// The curriculum: six progressive learning stages over the episode registry.
//
// Design rule — same as the rest of the knowledge layer: every relationship
// here is COMPUTED OR VERIFIED, never invented. The stage structure maps the
// directive's six teaching stages onto the studio's six series (the series
// letters stay the registry's grouping; the stage number is the pedagogical
// order). Every episode belongs to exactly one stage; every stage reference
// (concept, article, chapter, project) resolves against the real catalogs, and
// tests/learn.test.mjs fails the build if one does not.
//
// The stage scopes and outcomes below are the curriculum specification the
// site owner supplied with the learning-platform directive — they describe the
// territory a stage covers, not claims about any individual lesson. The
// lessons listed under a stage are whatever the registry actually contains.

import { EPISODES, SERIES, type LearnEpisode } from "./learn.ts";
import { CONCEPTS, PROJECTS, getConcept, getProject, type Concept, type Project } from "./taxonomy.ts";
import { CHAPTERS, type Chapter } from "./chapters.ts";
import { getAllPosts, type Post } from "./posts.ts";

export interface Stage {
  /** Pedagogical stage number, 1–6. */
  n: number;
  /** The registry's series letter this stage teaches. */
  series: LearnEpisode["series"];
  /** Stage title (the directive's stage names). */
  title: string;
  /** One paragraph: what this stage is for. */
  scope: string;
  /** The territory the stage covers (curriculum spec, owner-supplied). */
  outcomes: string[];
}

/* The six stages, in teaching order. The series letters are the registry's
   grouping; the stage numbers are the pedagogical progression the directive
   defines: understand the machines (A), own them (C), govern them (B), make
   knowledge computable (D), build with them (E), then examine real builds (F). */
export const STAGES: Stage[] = [
  {
    n: 1,
    series: "A",
    title: "Understanding Artificial Intelligence",
    scope:
      "Establish an accurate mental model of modern AI before any architecture " +
      "is built on top of it: what a language model actually is, how generation " +
      "works, where it fails, and what it costs to run.",
    outcomes: [
      "What language models actually are",
      "Tokenization and inference",
      "Neural networks and transformers",
      "Probabilistic generation",
      "Context windows and memory",
      "Model limitations and hallucinations",
      "Local inference and hardware requirements",
    ],
  },
  {
    n: 2,
    series: "C",
    title: "Computational Sovereignty",
    scope:
      "The principles of infrastructure ownership: why running the loop on " +
      "hardware you control is a precondition for everything after it, and what " +
      "the alternative actually costs.",
    outcomes: [
      "Local-first computing",
      "Open-weight models",
      "Running inference on consumer hardware",
      "Data ownership",
      "Infrastructure independence",
      "API dependency and cloud lock-in",
      "Sovereign computing architectures",
    ],
  },
  {
    n: 3,
    series: "B",
    title: "Governed Intelligence",
    scope:
      "The architecture of reliable autonomous systems: the model proposes and " +
      "a deterministic layer decides. This is the defining section of the " +
      "curriculum — the difference between an agent that can be trusted and an " +
      "agent that has been trusted.",
    outcomes: [
      "The Model Proposes, the Machine Decides",
      "Frozen Spine",
      "Deterministic authorization boundaries",
      "State machines",
      "Append-only event histories",
      "Policy enforcement",
      "Auditors and verification",
      "Execution control",
      "Persistent agent systems",
    ],
  },
  {
    n: 4,
    series: "D",
    title: "Knowledge Engineering",
    scope:
      "How information becomes structured, verifiable knowledge: retrieval is " +
      "not enough, compilation is the work, and every claim keeps its trail " +
      "back to evidence.",
    outcomes: [
      "Retrieval-augmented generation",
      "Knowledge graphs",
      "Entity resolution",
      "Claims and evidence",
      "Provenance",
      "Information asymmetry",
      "Knowledge compilation",
      "Research automation",
      "Continuous information monitoring",
    ],
  },
  {
    n: 5,
    series: "E",
    title: "Building Autonomous Systems",
    scope:
      "Practical engineering with real implementations as the examples: the " +
      "harness, the tools, the memory, the loop, and the verification that " +
      "makes long-horizon work honest.",
    outcomes: [
      "Agent harnesses",
      "Tool integration",
      "MCP",
      "Multi-agent orchestration",
      "Persistent memory",
      "Local inference infrastructure",
      "Autonomous workflows",
      "Long-horizon task execution",
      "API integration",
      "Automated testing and verification",
      "Media generation pipelines",
    ],
  },
  {
    n: 6,
    series: "F",
    title: "Engineering Demonstrations",
    scope:
      "A practical implementation library: real projects, real architectures, " +
      "real source code, and the failures that came with them — examined, not " +
      "promised.",
    outcomes: [
      "Examine real projects",
      "Understand their architecture",
      "Inspect their source code",
      "Reproduce the relevant techniques",
    ],
  },
];

/* ── Stage joins ──────────────────────────────────────────────────────────── */

export function stageOf(episode: LearnEpisode): Stage {
  const stage = STAGES.find((s) => s.series === episode.series);
  if (!stage) throw new Error(`no stage for series ${episode.series}`);
  return stage;
}

export function stageByNumber(n: number): Stage | undefined {
  return STAGES.find((s) => s.n === n);
}

/** The stage's lessons, in registry order within the stage. */
export function lessonsInStage(n: number): LearnEpisode[] {
  const stage = stageByNumber(n);
  if (!stage) return [];
  return EPISODES.filter((e) => e.series === stage.series).sort((a, b) =>
    a.id.localeCompare(b.id)
  );
}

/**
 * The recommended progression: stages 1–6 in order, episodes within a stage
 * sorted by id. Deterministic, so prev/next and the progress tracker always
 * agree. Every episode appears exactly once.
 */
export function curriculumOrder(): LearnEpisode[] {
  return STAGES.flatMap((s) => lessonsInStage(s.n));
}

export function prevEpisode(id: string): LearnEpisode | undefined {
  const order = curriculumOrder();
  const i = order.findIndex((e) => e.id === id);
  return i > 0 ? order[i - 1] : undefined;
}

export function nextEpisode(id: string): LearnEpisode | undefined {
  const order = curriculumOrder();
  const i = order.findIndex((e) => e.id === id);
  return i >= 0 && i < order.length - 1 ? order[i + 1] : undefined;
}

/** Other lessons in the same stage (for "continue in this stage" blocks). */
export function siblingLessons(id: string): LearnEpisode[] {
  const ep = EPISODES.find((e) => e.id === id);
  if (!ep) return [];
  return lessonsInStage(stageOf(ep).n).filter((e) => e.id !== id);
}

/* ── Resolution: every reference resolves against the real catalogs ───────── */

/** The post slugs a lesson's source URLs point at (URLs are absolute). */
export function episodeSourceSlugs(episode: LearnEpisode): string[] {
  return episode.sources
    .map((u) => {
      const m = /^https:\/\/www\.danielkliewer\.com\/blog\/(.+)$/.exec(u);
      return m ? m[1] : u;
    })
    .filter(Boolean);
}

/** The lesson's source articles, resolved against the published archive. An
 *  empty list means a source URL does not resolve — a defect the tests catch. */
export function episodeSourcePosts(episode: LearnEpisode): Post[] {
  const bySlug = new Map(getAllPosts().map((p) => [p.slug, p]));
  return episodeSourceSlugs(episode)
    .map((s) => bySlug.get(s))
    .filter((p): p is Post => Boolean(p));
}

/** The lesson's concepts, resolved against the concept catalog. */
export function episodeConcepts(episode: LearnEpisode): Concept[] {
  return episode.concepts
    .map((s) => getConcept(s))
    .filter((c): c is Concept => Boolean(c));
}

/** The lesson's book chapters, resolved against the chapter table. */
export function episodeChapters(episode: LearnEpisode): Chapter[] {
  return episode.chapters
    .map((n) => CHAPTERS.find((c) => c.n === n))
    .filter((c): c is Chapter => Boolean(c));
}

/** The project a lesson's repository URL belongs to, when the repo is one of
 *  the catalogued projects. Unresolved repos stay external links on the page. */
export function episodeProject(episode: LearnEpisode): Project | undefined {
  for (const url of episode.repos) {
    const p = PROJECTS.find((pr) => pr.repo === url);
    if (p) return p;
  }
  return undefined;
}

/** Every concept referenced by any lesson, for the graph view. */
export function allLessonConcepts(): Concept[] {
  const slugs = new Set(EPISODES.flatMap((e) => e.concepts));
  return CONCEPTS.filter((c) => slugs.has(c.slug));
}

/** View-local deterministic fingerprint (FNV-1a 32) for curriculum graph
 *  edges. This is NOT the authoritative relation graph's provenance hash —
 *  it is a stable content hash so an edge's identity changes if the edge
 *  does, which is all the explorer's detail panel needs. */
export function lessonEdgeFingerprint(type: string, from: string, to: string): string {
  const text = `${type}:${from}->${to}`;
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h.toString(16).padStart(8, "0");
}

/** The lesson node id used by the graph view (matches the route). */
export function lessonNodeId(id: string): string {
  return `/learn/${id.toLowerCase()}`;
}