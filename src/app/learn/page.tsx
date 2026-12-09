import Link from "next/link";
import type { Metadata } from "next";
import { Exhibit, Kicker, RuledRow, FigureRow, Figure } from "@/components/Archetypes";
import { GraphExplorer } from "@/components/GraphExplorer";
import { LessonProgressToggle, StageProgress } from "@/components/LessonProgress";
import { SITE, BOOK } from "@/config";
import { seo, breadcrumbSchema } from "@/lib/seo";
import { EPISODES, type LearnEpisode } from "@/lib/learn";
import {
  STAGES,
  lessonsInStage,
  curriculumOrder,
  episodeSourcePosts,
  episodeConcepts,
  episodeChapters,
  episodeProject,
  lessonNodeId,
} from "@/lib/curriculum";
import { learnExplorerInput } from "@/lib/learn-graph";
import { getAllPosts } from "@/lib/posts";
import { CHAPTERS } from "@/lib/chapters";
import { buildExplorerData } from "@/lib/explorer-core";

export const metadata: Metadata = seo({
  title: "Learn — the Computational Sovereignty curriculum",
  description:
    "Six stages from understanding AI to building governed autonomous systems on infrastructure you own — lessons linked to their articles, repositories, and the book.",
  path: "/learn",
  openGraph: { images: ["/images/og-home.jpg"] },
});

function LessonRow({ episode }: { episode: LearnEpisode }) {
  const published = episode.status === "published" && episode.youtube;
  const sources = episodeSourcePosts(episode);
  const concepts = episodeConcepts(episode);
  const chapters = episodeChapters(episode);
  const project = episodeProject(episode);
  return (
    <RuledRow
      key={episode.id}
      lead={episode.id}
      trailing={published ? `${Math.round(episode.duration_s ?? 0)}s` : "in production"}
    >
      <div className="block sm:flex sm:gap-8">
        {published && (
          <iframe
            src={`https://www.youtube.com/embed/${episode.youtube_id}`}
            title={`${episode.id} — ${episode.title}`}
            className="mt-4 w-full max-w-[300px] shrink-0 border border-rule bg-black sm:mt-0"
            style={{ aspectRatio: "9 / 16" }}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
            loading="lazy"
          />
        )}
        <div className="mt-4 block sm:mt-0">
          <Link href={lessonNodeId(episode.id)} className="group block">
            <span className="display-md block transition-colors group-hover:text-gold">
              {episode.title}
            </span>
          </Link>
          <span className="label mt-2 block">
            {episode.difficulty ? `Difficulty: ${episode.difficulty}` : "Curriculum lesson"}
            {episode.audience ? ` · For: ${episode.audience}` : ""}
          </span>
          {episode.objective && (
            <span className="mt-3 block max-w-2xl leading-relaxed text-ink-2">
              {episode.objective}
            </span>
          )}
          {concepts.length > 0 && (
            <span className="mt-3 block max-w-2xl text-sm leading-relaxed text-ink-3">
              Concepts:{" "}
              {concepts.map((c, i) => (
                <span key={c.slug}>
                  {i > 0 && " · "}
                  <Link href={`/concepts/${c.slug}`} className="transition-colors hover:text-gold">
                    {c.name}
                  </Link>
                </span>
              ))}
            </span>
          )}
          <span className="mt-2 block max-w-2xl text-sm leading-relaxed text-ink-3">
            {sources.length > 0 && (
              <>
                Sources:{" "}
                {sources.map((p, i) => (
                  <span key={p.slug}>
                    {i > 0 && " · "}
                    <Link href={`/blog/${p.slug}`} className="transition-colors hover:text-gold">
                      {p.title}
                    </Link>
                  </span>
                ))}
                {" · "}
              </>
            )}
            {episode.repos.map((r, i) => (
              <span key={r}>
                {i > 0 && " · "}
                <a href={r} className="transition-colors hover:text-gold">
                  {r.split("github.com/")[1]} ↗
                </a>
              </span>
            ))}
            {project && (
              <>
                {" · "}
                <Link href={`/projects/${project.slug}`} className="transition-colors hover:text-gold">
                  {project.name}
                </Link>
              </>
            )}
            {chapters.length > 0 && (
              <>
                {" · Book: "}
                {chapters.map((c, i) => (
                  <span key={c.n}>
                    {i > 0 && ", "}
                    <Link href="/book" className="transition-colors hover:text-gold">
                      ch. {c.n}
                    </Link>
                  </span>
                ))}
              </>
            )}
          </span>
          <span className="mt-4 block">
            <LessonProgressToggle episodeId={episode.id} />
          </span>
        </div>
      </div>
    </RuledRow>
  );
}

export default function LearnPage() {
  const published = EPISODES.filter((e) => e.status === "published").length;
  const order = curriculumOrder();
  const explorerData = buildExplorerData(learnExplorerInput(SITE.url));
  const initialSelected = lessonNodeId(order[0].id);

  const sourceArticleCount = new Set(order.flatMap((e) => episodeSourcePosts(e).map((p) => p.slug))).size;
  const repoCount = new Set(order.flatMap((e) => e.repos)).size;
  const bookParts = new Set(CHAPTERS.map((c) => c.part)).size;
  const lessonsWithChapters = order.filter((e) => e.chapters.length > 0).length;
  const chaptersCovered = new Set(order.flatMap((e) => e.chapters)).size;

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Learn", path: "/learn" },
          ]),
        }}
      />

      <Exhibit>
        <Kicker>Learn</Kicker>
        <h1 className="display-lg mt-6 max-w-3xl">
          Learn to build the machines behind artificial intelligence.
        </h1>
        <p className="mt-8 max-w-2xl text-lg leading-relaxed text-ink-2">
          This is not a prompting course. It is an education in understanding
          and constructing the systems behind AI: what a language model
          actually is, how to govern an autonomous agent so it cannot exceed
          its authority, how knowledge becomes verifiable, and how to own the
          whole loop on hardware you control. Enter without prior knowledge;
          leave able to build the next generation of computational
          infrastructure.
        </p>
        <p className="mt-5 max-w-2xl leading-relaxed text-ink-3">
          {published} of {EPISODES.length} lessons published. Every lesson
          carries its sources — a video without a traceable claim is a defect,
          the same rule the systems follow. Progress is tracked locally in your
          browser; no account, nothing transmitted.
        </p>
      </Exhibit>

      <section className="border-b border-rule">
        <div className="mx-auto w-full max-w-5xl px-6 py-12">
          <FigureRow>
            <Figure value={String(order.length)} label="lessons" />
            <Figure value={String(STAGES.length)} label="learning stages" />
            <Figure value={String(sourceArticleCount)} label="source articles" />
            <Figure value={String(repoCount)} label="repositories" />
            <Figure value={`${chaptersCovered}/${CHAPTERS.length}`} label="book chapters mapped" />
          </FigureRow>
        </div>
      </section>

      <section className="border-b border-rule">
        <div className="mx-auto w-full max-w-5xl px-6 py-16">
          <Kicker>Where to begin</Kicker>
          <h2 className="display-md mt-5 max-w-2xl">
            Six stages, in the order the ideas depend on each other.
          </h2>
          <p className="mt-6 max-w-2xl leading-relaxed text-ink-2">
            Start at stage 1 and work forward, or jump to the stage your
            question belongs to. Each stage states what it covers; each lesson
            states what it teaches and links the article, repository, and
            chapter where the idea is worked out in full.
          </p>
          <ol className="mt-10 grid gap-px border border-rule bg-rule sm:grid-cols-2 lg:grid-cols-3">
            {STAGES.map((stage) => {
              const lessons = lessonsInStage(stage.n);
              return (
                <li key={stage.n} className="bg-void p-6">
                  <a href={`#stage-${stage.n}`} className="group block">
                    <span className="data font-mono text-2xl text-gold">
                      {String(stage.n).padStart(2, "0")}
                    </span>
                    <span className="display-md mt-3 block transition-colors group-hover:text-gold">
                      {stage.title}
                    </span>
                    <span className="label mt-2 block">
                      Series {stage.series} · {lessons.length} lessons
                    </span>
                  </a>
                </li>
              );
            })}
          </ol>
        </div>
      </section>

      {STAGES.map((stage, i) => {
        const lessons = lessonsInStage(stage.n);
        return (
          <section
            key={stage.n}
            id={`stage-${stage.n}`}
            className={`border-t border-rule ${i % 2 === 1 ? "bg-void-2" : ""}`}
          >
            <div className="mx-auto w-full max-w-5xl px-6 py-16">
              <div className="flex flex-wrap items-baseline justify-between gap-4">
                <p className="label text-gold">
                  Stage {String(stage.n).padStart(2, "0")} — Series {stage.series}
                </p>
                <StageProgress episodeIds={lessons.map((e) => e.id)} />
              </div>
              <h2 className="display-lg mt-4 max-w-3xl">{stage.title}</h2>
              <p className="mt-6 max-w-2xl leading-relaxed text-ink-2">{stage.scope}</p>
              <div className="mt-6 max-w-2xl">
                <p className="label">This stage covers</p>
                <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                  {stage.outcomes.map((o) => (
                    <li key={o} className="flex items-baseline gap-3 text-sm leading-relaxed text-ink-3">
                      <span aria-hidden="true" className="inline-block h-px w-4 shrink-0 translate-y-[-3px] bg-gold" />
                      {o}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="mt-10 border-t border-rule">
                {lessons.map((e) => (
                  <LessonRow key={e.id} episode={e} />
                ))}
              </div>
            </div>
          </section>
        );
      })}

      <section className="border-t border-rule bg-void-2">
        <div className="mx-auto w-full max-w-5xl px-6 py-16">
          <Kicker>How the ideas connect</Kicker>
          <h2 className="display-md mt-5 max-w-2xl">
            The curriculum is one connected discipline, not a playlist.
          </h2>
          <p className="mt-6 max-w-2xl leading-relaxed text-ink-2">
            Every lesson is a node in the same knowledge graph that powers the
            rest of this site: follow a lesson into the concept it teaches, the
            article it draws from, the project it demonstrates, or the book
            chapter it maps to. The full graph lives at{" "}
            <Link href="/graph" className="text-gold transition-colors hover:text-ink-1">
              /graph
            </Link>
            ; this view is scoped to the curriculum.
          </p>
          <div className="mt-10">
            <GraphExplorer data={explorerData} initialSelected={initialSelected} />
          </div>
        </div>
      </section>

      <section className="border-t border-rule">
        <div className="mx-auto w-full max-w-5xl px-6 py-16">
          <Kicker>The book</Kicker>
          <h2 className="display-md mt-5 max-w-2xl">
            {BOOK.title}: {BOOK.subtitle}
          </h2>
          <p className="mt-6 max-w-2xl leading-relaxed text-ink-2">
            The lessons teach the ideas; the book is the comprehensive
            architectural framework behind them — {CHAPTERS.length} chapters
            across {bookParts} parts, from why sovereignty is a precondition
            to the practice of shipping sovereign software. {lessonsWithChapters}{" "}
            of the {order.length} lessons map to a chapter; the book is where
            the whole system is worked out in full.
          </p>
          <p className="mt-4 max-w-2xl leading-relaxed text-ink-3">
            Read it if you want the complete framework rather than the lesson
            path. Chapter 1 is free, no gate.
          </p>
          <p className="mt-6 flex flex-wrap gap-x-8 gap-y-3">
            <Link href="/book" className="display-md text-gold transition-colors hover:text-ink-1">
              About the book →
            </Link>
            <a
              href={BOOK.amazonUrl}
              className="display-md text-gold transition-colors hover:text-ink-1"
            >
              Get the book ↗
            </a>
            <Link href={BOOK.sampleUrl} className="display-md text-ink-2 transition-colors hover:text-gold">
              Read the free chapter →
            </Link>
          </p>
        </div>
      </section>
    </>
  );
}