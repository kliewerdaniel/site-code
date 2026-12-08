import Link from "next/link";
import type { Metadata } from "next";
import { Exhibit, Kicker, RuledRow } from "@/components/Archetypes";
import { seo } from "@/lib/seo";
import { EPISODES, SERIES, episodesBySeries } from "@/lib/learn";

export const metadata: Metadata = seo({
  title: "Learn — Computational Sovereignty series",
  description:
    "A technical learning series by Daniel Kliewer: short videos that teach the ideas behind the systems here, each one linked to its source article, repository, and chapter of Computational Sovereignty.",
  path: "/learn",
  openGraph: { images: ["/images/og-home.jpg"] },
});

export default function LearnPage() {
  const published = EPISODES.filter((e) => e.status === "published").length;

  return (
    <>
      <Exhibit>
        <Kicker>Learn</Kicker>
        <h1 className="display-lg mt-6 max-w-3xl">
          The argument, in sixty seconds at a time.
        </h1>
        <p className="mt-8 max-w-2xl text-lg leading-relaxed text-ink-2">
          A technical learning series by Daniel Kliewer. Each episode teaches
          one idea from the work here — what a language model actually is, why
          a model should not authorize itself, what local inference really
          costs — and links to the article, the repository, and the chapter
          where the idea is worked out in full.
        </p>
        <p className="mt-5 max-w-2xl leading-relaxed text-ink-3">
          {published} of {EPISODES.length} episodes published; the rest are in
          production. Every episode carries its sources: a video without a
          traceable claim is a defect, the same rule the systems follow.
        </p>
      </Exhibit>

      {episodesBySeries().map(([series, eps]) => (
        <section key={series} className="border-t border-rule bg-void-2">
          <div className="mx-auto w-full max-w-5xl px-6 py-16">
            <p className="display-md mb-8 text-gold">
              Series {series} — {SERIES[series]}
            </p>
            {eps.map((e) => (
              <RuledRow
                key={e.id}
                lead={e.id}
                trailing={
                  e.status === "published" ? "published" : "in production"
                }
              >
                <div className="block">
                  <span className="display-md block">{e.title}</span>
                  <span className="mt-2 block max-w-2xl leading-relaxed text-ink-2">
                    {e.status === "published" && e.youtube ? (
                      <Link
                        href={e.youtube}
                        className="transition-colors hover:text-gold"
                      >
                        Watch the episode ↗
                      </Link>
                    ) : (
                      "In production — sources below are live."
                    )}
                  </span>
                  <span className="mt-2 block max-w-2xl text-sm leading-relaxed text-ink-3">
                    Sources:{" "}
                    {e.sources.map((s, i) => (
                      <span key={s}>
                        {i > 0 && " · "}
                        <Link
                          href={s.replace("https://www.danielkliewer.com", "")}
                          className="transition-colors hover:text-gold"
                        >
                          {s.split("/blog/")[1]}
                        </Link>
                      </span>
                    ))}
                    {" · "}
                    {e.repos.map((r, i) => (
                      <span key={r}>
                        {i > 0 && " · "}
                        <Link
                          href={r}
                          className="transition-colors hover:text-gold"
                        >
                          {r.split("github.com/")[1]}
                        </Link>
                      </span>
                    ))}
                  </span>
                </div>
              </RuledRow>
            ))}
          </div>
        </section>
      ))}

      <section className="border-t border-rule">
        <div className="mx-auto w-full max-w-5xl px-6 py-16">
          <p className="max-w-2xl leading-relaxed text-ink-2">
            The larger framework is the book:{" "}
            <span className="text-ink-1">
              Computational Sovereignty: Building Local-First AI Systems
            </span>
            . Chapter 1 is free, no gate.
          </p>
          <p className="mt-4 max-w-2xl">
            <Link
              href="/book"
              className="display-md text-gold transition-colors hover:text-ink-1"
            >
              About the book →
            </Link>
          </p>
        </div>
      </section>
    </>
  );
}