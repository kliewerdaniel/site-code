// The learn registry: the Computational Sovereignty video series.
//
// Design rule inherited from taxonomy.ts — every source URL here is
// RESOLVED against the live research archive, never invented. Published
// episodes carry their YouTube URL; in-production episodes say so.
// Status is a fact about the studio record (VIDEO_CATALOG.json), not a
// promise about the roadmap.

export interface LearnEpisode {
  id: string;
  title: string;
  series: "A" | "B" | "C" | "D" | "E" | "F";
  status: "published" | "in_production";
  youtube?: string;
  sources: string[];
  repos: string[];
}

export const SERIES: Record<string, string> = {
  A: "Understanding Artificial Intelligence",
  B: "The Model Proposes, the Machine Decides",
  C: "Computational Sovereignty",
  D: "Knowledge Engineering",
  E: "Building Autonomous Systems",
  F: "Engineering Demonstrations",
};

export const EPISODES: LearnEpisode[] = [
  {
    id: "CS-001",
    title: "What Computational Sovereignty Actually Means",
    series: "C",
    status: "published",
    youtube: "https://www.youtube.com/shorts/4XXh8MlNEo0",
    sources: ["https://www.danielkliewer.com/blog/2026-03-29-architecture-of-autonomy", "https://www.danielkliewer.com/blog/2026-03-28-sovereignty-manifesto", "https://www.danielkliewer.com/blog/2026-03-28-architecture-as-autonomy", "https://www.danielkliewer.com/blog/2026-07-05-local-ai-architecture-synthesis"],
    repos: ["https://github.com/kliewerdaniel/sovereign-agent-stack", "https://github.com/kliewerdaniel/sovereign-intelligence-stack"],
  },
  {
    id: "CS-002",
    title: "The Model Proposes, the Machine Decides",
    series: "B",
    status: "published",
    youtube: "https://www.youtube.com/shorts/QG0i8ddfhqE",
    sources: ["https://www.danielkliewer.com/blog/2026-12-04-the-model-proposes-the-machine-decides", "https://www.danielkliewer.com/blog/2026-10-29-frozen-spine-reference-model-enforcement", "https://www.danielkliewer.com/blog/2026-11-04-architecture-of-reliable-intelligence", "https://www.danielkliewer.com/blog/2026-11-04-boundaries-of-intelligence"],
    repos: ["https://github.com/kliewerdaniel/sovereign-agent-stack"],
  },
  {
    id: "CS-003",
    title: "Giving an AI a Tool Does Not Give It Authority",
    series: "B",
    status: "published",
    youtube: "https://www.youtube.com/shorts/NDniz45RAbs",
    sources: ["https://www.danielkliewer.com/blog/2026-09-04-sovereign-agent-stack-a-local-first-compile-time-ai-agent-framework", "https://www.danielkliewer.com/blog/2026-12-04-the-model-proposes-the-machine-decides", "https://www.danielkliewer.com/blog/2026-07-02-context-engineering-the-real-full-stack-development-paradigm"],
    repos: ["https://github.com/kliewerdaniel/sovereign-agent-stack"],
  },
  {
    id: "CS-004",
    title: "What Local AI Actually Costs",
    series: "C",
    status: "published",
    youtube: "https://www.youtube.com/shorts/TpwQWp9YEVg",
    sources: ["https://www.danielkliewer.com/blog/2026-09-04-the-rented-sovereign-agent-agency-stack", "https://www.danielkliewer.com/blog/2026-07-06-the-sovereign-loop-why-model-local-ai-is-the-missing-os-layer", "https://www.danielkliewer.com/blog/2025-11-14-2025-inference-new-geography-intelligence", "https://www.danielkliewer.com/blog/2026-12-03-qwen4-35b-a3b-mlx-local-hermes"],
    repos: ["https://github.com/kliewerdaniel/sovereign-intelligence-stack"],
  },
  {
    id: "CS-005",
    title: "Why RAG Alone Is Not Enough",
    series: "D",
    status: "published",
    youtube: "https://www.youtube.com/shorts/Wfu7XoBqZH4",
    sources: ["https://www.danielkliewer.com/blog/2026-07-11-knowledge-compiler-compiling-human-knowledge-into-static-semantic-artifacts", "https://www.danielkliewer.com/blog/2026-07-05-retrieval-architecture-synthesis", "https://www.danielkliewer.com/blog/2025-11-15-building-evaluating-local-research-assistant-graphrag-vero-eval", "https://www.danielkliewer.com/blog/2026-07-09-telemetry-intelligence-engine"],
    repos: ["https://github.com/kliewerdaniel/ganymede4", "https://github.com/kliewerdaniel/GraphRAGEval"],
  },
  {
    id: "CS-101",
    title: "What a Language Model Actually Does",
    series: "A",
    status: "published",
    youtube: "https://www.youtube.com/shorts/nyX6yNn7qL0",
    sources: ["https://www.danielkliewer.com/blog/2025-07-06-demystifying-large-language-models"],
    repos: ["https://github.com/kliewerdaniel/site-code"],
  },
  {
    id: "CS-102",
    title: "Why Probabilistic Systems Make Mistakes",
    series: "A",
    status: "published",
    youtube: "https://www.youtube.com/shorts/rygtWUmBB90",
    sources: ["https://www.danielkliewer.com/blog/2025-07-06-demystifying-large-language-models", "https://www.danielkliewer.com/blog/2026-11-04-architecture-of-reliable-intelligence"],
    repos: ["https://github.com/kliewerdaniel/sovereign-agent-stack"],
  },
  {
    id: "CS-104",
    title: "The Auditor Pattern: Why the Model Never Grades Its Own Homework",
    series: "B",
    status: "published",
    youtube: "https://www.youtube.com/shorts/auTF2-v5BGI",
    sources: ["https://www.danielkliewer.com/blog/2026-11-04-architecture-of-reliable-intelligence", "https://www.danielkliewer.com/blog/2026-11-04-boundaries-of-intelligence", "https://www.danielkliewer.com/blog/2026-12-04-the-model-proposes-the-machine-decides"],
    repos: ["https://github.com/kliewerdaniel/sovereign-agent-stack"],
  },
  {
    id: "CS-108",
    title: "The Missing Stack: Context Engineering and Agent Harnesses",
    series: "E",
    status: "published",
    youtube: "https://www.youtube.com/shorts/duPjvutQ6pg",
    sources: ["https://www.danielkliewer.com/blog/2026-07-02-context-engineering-the-real-full-stack-development-paradigm", "https://www.danielkliewer.com/blog/2026-07-02-context-engineering-the-blind-spots-and-the-real-full-stack-development-paradigm"],
    repos: ["https://github.com/kliewerdaniel/sovereign-agent-stack"],
  },
  {
    id: "CS-109",
    title: "Persistent Memory for Agents: What Compounds",
    series: "E",
    status: "published",
    youtube: "https://www.youtube.com/shorts/OQf15ITbqA8",
    sources: ["https://www.danielkliewer.com/blog/2026-06-14-sovereign-memory-bank-a-deep-dive-into-autonomous-cognitive-memory-for-agent-systems", "https://www.danielkliewer.com/blog/2026-07-05-retrieval-architecture-synthesis"],
    repos: ["https://github.com/kliewerdaniel/sovereignBank"],
  },
  {
    id: "CS-103",
    title: "The Frozen Spine, Explained",
    series: "B",
    status: "in_production",
    sources: ["https://www.danielkliewer.com/blog/2026-10-29-frozen-spine-reference-model-enforcement"],
    repos: ["https://github.com/kliewerdaniel/sovereign-agent-stack"],
  },
  {
    id: "CS-105",
    title: "Your First Local Model: The VRAM Math",
    series: "C",
    status: "in_production",
    sources: ["https://www.danielkliewer.com/blog/2026-12-03-qwen4-35b-a3b-mlx-local-hermes", "https://www.danielkliewer.com/blog/2026-07-05-local-ai-architecture-synthesis"],
    repos: ["https://github.com/kliewerdaniel/sovereign-intelligence-stack"],
  },
  {
    id: "CS-106",
    title: "Evaluating Retrieval Honestly",
    series: "D",
    status: "in_production",
    sources: ["https://www.danielkliewer.com/blog/2025-11-15-building-evaluating-local-research-assistant-graphrag-vero-eval"],
    repos: ["https://github.com/kliewerdaniel/GraphRAGEval"],
  },
  {
    id: "CS-107",
    title: "Knowledge Compilation End-to-End: Ganymede",
    series: "D",
    status: "in_production",
    sources: ["https://www.danielkliewer.com/blog/2026-11-13-productizing-the-knowledge-compiler", "https://www.danielkliewer.com/blog/2026-10-25-ganymede-the-archive-of-the-gods"],
    repos: ["https://github.com/kliewerdaniel/ganymede4", "https://github.com/kliewerdaniel/site-code"],
  },
  {
    id: "CS-110",
    title: "The Dissolve That Wasn't Applied: Four Silent Failures",
    series: "F",
    status: "in_production",
    sources: ["https://www.danielkliewer.com/blog/2026-10-25-the-dissolve-that-wasnt-applied"],
    repos: ["https://github.com/kliewerdaniel/hermes-local-video-studio"],
  },
];

export function episodesBySeries(): [string, LearnEpisode[]][] {
  const order = ["A", "B", "C", "D", "E", "F"];
  return order
    .map((s) => [s, EPISODES.filter((e) => e.series === s)] as [string, LearnEpisode[]])
    .filter(([, eps]) => eps.length > 0);
}
