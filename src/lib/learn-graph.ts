// learn-graph.ts — the curriculum graph view, built from the real catalogs.
//
// This is the pure half of the /learn graph: it assembles the explorer input
// (lessons + the concepts, articles, projects and chapters they connect to +
// the authoritative relations between them) from the same sources as /graph and
// /agents/graph.json. It is never a second hand-authored graph.
//
// Plain relative imports on purpose: the node --test suite imports this module
// outside a Next build, where the `@/` alias does not resolve. The site URL is
// a parameter, not an import, so the module stays side-effect free.

import { EPISODES, type LearnEpisode } from "./learn.ts";
import {
  curriculumOrder,
  episodeSourcePosts,
  episodeConcepts,
  episodeChapters,
  episodeProject,
  lessonEdgeFingerprint,
  lessonNodeId,
} from "./curriculum.ts";
import { PROJECTS, CONCEPTS } from "./taxonomy.ts";
import { CHAPTERS } from "./chapters.ts";
import { getAllPosts } from "./posts.ts";
import { relationGraph } from "./relations.ts";
import type { ExplorerInput } from "./explorer-core.ts";

export function learnExplorerInput(siteUrl: string): ExplorerInput {
  const graph = relationGraph();
  const lessons = curriculumOrder();

  const conceptSlugs = new Set(lessons.flatMap((e) => e.concepts));
  const articleSlugs = new Set(lessons.flatMap((e) => episodeSourcePosts(e).map((p) => p.slug)));
  const projectSlugs = new Set(
    lessons.flatMap((e) => (episodeProject(e) ? [episodeProject(e)!.slug] : []))
  );
  const chapterNums = new Set(lessons.flatMap((e) => e.chapters));

  const included = new Set<string>();
  for (const e of lessons) included.add(lessonNodeId(e.id));
  for (const s of conceptSlugs) included.add(`/concepts/${s}`);
  for (const s of articleSlugs) included.add(`/blog/${s}`);
  for (const s of projectSlugs) included.add(`/projects/${s}`);
  for (const n of chapterNums) included.add(`chapter:${n}`);

  const edges: ExplorerInput["edges"] = [];
  const addLessonEdge = (type: string, from: string, to: string) => {
    edges.push({
      id: `${type}:${from}->${to}`,
      from,
      to,
      type,
      status: "declared",
      verification: "curated",
      provenance: {
        source: "src/lib/learn-graph.ts",
        fingerprint: lessonEdgeFingerprint(type, from, to),
      },
    });
  };

  for (const e of lessons) {
    const from = lessonNodeId(e.id);
    for (const c of episodeConcepts(e)) addLessonEdge("teaches", from, `/concepts/${c.slug}`);
    for (const p of episodeSourcePosts(e)) addLessonEdge("draws_from", from, `/blog/${p.slug}`);
    const proj = episodeProject(e);
    if (proj) addLessonEdge("demonstrates", from, `/projects/${proj.slug}`);
    for (const ch of episodeChapters(e)) addLessonEdge("maps_to_chapter", from, `chapter:${ch.n}`);
  }
  const order = curriculumOrder();
  for (let i = 0; i + 1 < order.length; i++) {
    addLessonEdge("prerequisite_for", lessonNodeId(order[i].id), lessonNodeId(order[i + 1].id));
  }

  // Authoritative relations whose both endpoints are in the included set.
  for (const e of Object.values(graph.edges).flat()) {
    if (included.has(e.from) && included.has(e.to)) {
      edges.push({
        id: e.id,
        from: e.from,
        to: e.to,
        type: e.type,
        status: e.status,
        verification: e.verification,
        provenance: { source: e.provenance.source, fingerprint: e.provenance.fingerprint },
      });
    }
  }

  return {
    articles: getAllPosts()
      .filter((p) => articleSlugs.has(p.slug))
      .map((p) => ({ slug: p.slug, title: p.title, url: `${siteUrl}/blog/${p.slug}` })),
    projects: PROJECTS.filter((p) => projectSlugs.has(p.slug)).map((p) => ({
      slug: p.slug,
      name: p.name,
      url: `${siteUrl}/projects/${p.slug}`,
    })),
    concepts: CONCEPTS.filter((c) => conceptSlugs.has(c.slug)).map((c) => ({
      slug: c.slug,
      name: c.name,
      url: `${siteUrl}/concepts/${c.slug}`,
    })),
    paths: [],
    chapters: CHAPTERS.filter((c) => chapterNums.has(c.n)).map((c) => ({
      n: c.n,
      title: c.title,
      url: `${siteUrl}/book`,
    })),
    lessons: lessons.map((e) => ({
      id: e.id,
      title: e.title,
      url: `${siteUrl}${lessonNodeId(e.id)}`,
    })),
    edges,
  };
}