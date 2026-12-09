import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { Exhibit, Kicker } from "@/components/Archetypes";
import { LessonProgressToggle } from "@/components/LessonProgress";
import { SITE } from "@/config";
import { seo, jsonLd, breadcrumbSchema, videoSchema } from "@/lib/seo";
import { EPISODES } from "@/lib/learn";
import {
  stageOf,
  prevEpisode,
  nextEpisode,
  siblingLessons,
  episodeSourcePosts,
  episodeConcepts,
  episodeChapters,
  episodeProject,
  lessonNodeId,
} from "@/lib/curriculum";

interface Props {
  params: Promise<{ id: string }>;
}

export function generateStaticParams() {
  return EPISODES.map((e) => ({ id: e.id.toLowerCase() }));
}

function resolve(id: string) {
  return EPISODES.find((e) => e.id.toLowerCase() === id.toLowerCase());
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const episode = resolve(id);
  if (!episode) {
    return seo({ title: "Lesson", description: "", path: `/learn/${id}` });
  }
  return seo({
    title: `${episode.id} — ${episode.title}`,
    description: episode.objective ?? episode.title,
    path: lessonNodeId(episode.id),
  });
}

export default async function LessonPage({ params }: Props) {
  const { id } = await params;
  const episode = resolve(id);
  if (!episode) notFound();

  const stage = stageOf(episode);
  const published = episode.status === "published" && episode.youtube;
  const prev = prevEpisode(episode.id);
  const next = nextEpisode(episode.id);
  const siblings = siblingLessons(episode.id);
  const sources = episodeSourcePosts(episode);
  const concepts = episodeConcepts(episode);
  const chapters = episodeChapters(episode);
  const project = episodeProject(episode);
  const path = lessonNodeId(episode.id);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Learn", path: "/learn" },
            { name: `${episode.id} — ${episode.title}`, path },
          ]),
        }}
      />
      {published && episode.youtube_id && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: jsonLd(
              videoSchema(
                {
                  title: episode.title,
                  description: episode.objective ?? episode.title,
                  youtubeId: episode.youtube_id,
                  path,
                  durationS: episode.duration_s,
                  uploadDate: episode.upload_date,
                },
                SITE.url
              )
            ),
          }}
        />
      )}

      <Exhibit>
        <nav aria-label="Breadcrumb" className="mb-8 font-mono text-xs text-ink-2">
          <Link href="/" className="transition-colors hover:text-gold">Home</Link>
          <span className="mx-2">/</span>
          <Link href="/learn" className="transition-colors hover:text-gold">Learn</Link>
          <span className="mx-2">/</span>
          <span className="text-ink-3">{episode.id}</span>
        </nav>
        <Kicker>
          Stage {String(stage.n).padStart(2, "0")} — {stage.title} · {episode.id}
        </Kicker>
        <h1 className="display-lg mt-6 max-w-3xl">{episode.title}</h1>
        <p className="label mt-5 max-w-2xl">
          {published
            ? `${Math.round(episode.duration_s ?? 0)}s${episode.difficulty ? ` · ${episode.difficulty}` : ""}${episode.upload_date ? ` · published ${episode.upload_date.slice(0, 10)}` : ""}`
            : "In production — the sources below are live."}
        </p>

        {published && (
          <iframe
            src={`https://www.youtube.com/embed/${episode.youtube_id}`}
            title={`${episode.id} — ${episode.title}`}
            className="mt-10 w-full max-w-[340px] border border-rule bg-black"
            style={{ aspectRatio: "9 / 16" }}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
            loading="lazy"
          />
        )}

        {episode.objective && (
          <div className="mt-10 max-w-2xl">
            <p className="label">Learning objective</p>
            <p className="mt-3 leading-relaxed text-ink-2">{episode.objective}</p>
          </div>
        )}
        {episode.audience && (
          <div className="mt-6 max-w-2xl">
            <p className="label">Who this is for</p>
            <p className="mt-3 leading-relaxed text-ink-2">{episode.audience}</p>
          </div>
        )}

        <div className="mt-8">
          <LessonProgressToggle episodeId={episode.id} />
        </div>
      </Exhibit>

      {(sources.length > 0 || episode.repos.length > 0 || chapters.length > 0) && (
        <section className="border-t border-rule bg-void-2">
          <div className="mx-auto w-full max-w-5xl px-6 py-16">
            <Kicker>Go deeper</Kicker>
            <p className="mt-5 max-w-2xl leading-relaxed text-ink-2">
              The video is the introduction; the work behind it is the subject.
              Everything below is real material this lesson draws from or
              demonstrates — nothing here is promised that does not exist.
            </p>
            <div className="mt-10 grid gap-10 md:grid-cols-3">
              {sources.length > 0 && (
                <div>
                  <p className="label">Source articles</p>
                  <ul className="mt-4 space-y-3">
                    {sources.map((p) => (
                      <li key={p.slug}>
                        <Link href={`/blog/${p.slug}`} className="group block">
                          <span className="block leading-relaxed text-ink-2 transition-colors group-hover:text-gold">
                            {p.title}
                          </span>
                          <span className="label mt-1 block">{p.date}</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {episode.repos.length > 0 && (
                <div>
                  <p className="label">Repositories</p>
                  <ul className="mt-4 space-y-3">
                    {episode.repos.map((r) => {
                      const name = r.split("github.com/")[1];
                      return (
                        <li key={r}>
                          <a href={r} className="block leading-relaxed text-ink-2 transition-colors hover:text-gold">
                            {name} ↗
                          </a>
                          {project && project.repo === r && (
                            <Link href={`/projects/${project.slug}`} className="label mt-1 block transition-colors hover:text-gold">
                              Catalogued project →
                            </Link>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                </div>
              )}
              {chapters.length > 0 && (
                <div>
                  <p className="label">Book chapters</p>
                  <ul className="mt-4 space-y-3">
                    {chapters.map((c) => (
                      <li key={c.n}>
                        <Link href="/book" className="group block">
                          <span className="block leading-relaxed text-ink-2 transition-colors group-hover:text-gold">
                            {c.n}. {c.title}
                          </span>
                          <span className="label mt-1 block">{c.part}</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {concepts.length > 0 && (
        <section className="border-t border-rule">
          <div className="mx-auto w-full max-w-5xl px-6 py-16">
            <Kicker>Connected concepts</Kicker>
            <ul className="mt-8 grid gap-px border border-rule bg-rule sm:grid-cols-2">
              {concepts.map((c) => (
                <li key={c.slug} className="bg-void p-6">
                  <Link href={`/concepts/${c.slug}`} className="group block">
                    <span className="display-md block transition-colors group-hover:text-gold">{c.name}</span>
                    <span className="mt-2 block leading-relaxed text-ink-3">{c.oneLiner}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      <section className="border-t border-rule bg-void-2">
        <div className="mx-auto w-full max-w-5xl px-6 py-16">
          <Kicker>Continue</Kicker>
          <div className="mt-8 flex flex-wrap items-center gap-4">
            {prev ? (
              <Link href={lessonNodeId(prev.id)} className="display-md text-ink-2 transition-colors hover:text-gold">
                ← {prev.id}
              </Link>
            ) : (
              <span className="label text-ink-3">Start of the curriculum</span>
            )}
            {next ? (
              <Link href={lessonNodeId(next.id)} className="display-md text-ink-2 transition-colors hover:text-gold">
                {next.id} →
              </Link>
            ) : (
              <span className="label text-ink-3">End of the curriculum</span>
            )}
          </div>
          {siblings.length > 0 && (
            <div className="mt-10">
              <p className="label">More in this stage</p>
              <ul className="mt-4 space-y-3">
                {siblings.map((s) => (
                  <li key={s.id}>
                    <Link href={lessonNodeId(s.id)} className="group block">
                      <span className="font-mono text-sm text-gold">{s.id}</span>
                      <span className="ml-3 leading-relaxed text-ink-2 transition-colors group-hover:text-gold">
                        {s.title}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
          <p className="mt-10 max-w-2xl leading-relaxed text-ink-3">
            The full knowledge graph — how every concept, article, project and
            chapter connects — lives at{" "}
            <Link href="/graph" className="text-gold transition-colors hover:text-ink-1">/graph</Link>.
          </p>
        </div>
      </section>
    </>
  );
}