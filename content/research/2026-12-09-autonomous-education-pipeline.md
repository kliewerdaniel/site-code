---
author: Daniel Kliewer
canonical_url: /blog/2026-12-09-autonomous-education-pipeline
date: 2026-12-09
description: "Research and repos become a knowledge graph, the graph becomes a six-stage curriculum, and the curriculum becomes narrated, verified video and a lesson."
image: /images/cs-campaign-cover.png
layout: post
title: "How I Built an Autonomous AI Education Pipeline"
seoTitle: "How I Built an Autonomous AI Education Pipeline"
seoDescription: "Research and repos become a knowledge graph, the graph becomes a six-stage curriculum, the curriculum becomes narrated, QC-verified video, and the video becomes a structured lesson page — a reproducible pipeline."
og:description: "A reproducible engineering pipeline: research and repos become a knowledge graph, the graph becomes a curriculum, the curriculum becomes narrated video, and the video becomes a structured lesson page — with verification at every handoff."
og:image: /images/cs-campaign-cover.png
og:title: "How I Built an Autonomous AI Education Pipeline"
og:type: article
og:url: /blog/2026-12-09-autonomous-education-pipeline
tags:
  - local-ai
  - ai-agents
  - agent-architecture
  - knowledge-compilation
  - provenance
  - knowledge-graph
  - video-editing
  - local-image-generation
  - guardrails
  - frozen-spine
  - deterministic
  - verification
  - hermes-agent
  - computational-sovereignty
twitter:card: summary_large_image
twitter:description: "Research and repos become a knowledge graph, the graph becomes a curriculum, the curriculum becomes narrated video, and the video becomes a structured lesson page — verified at every handoff."
twitter:image: /images/cs-campaign-cover.png
twitter:title: "How I Built an Autonomous AI Education Pipeline"
---

# How I Built an Autonomous AI Education Pipeline: From Source Code to Published Lessons

This document is a reconstruction of a real system, not a proposal. Everything below
was read out of the repositories that produced it, and every command named here was
run against that code. Where something is *not* implemented, I say so and mark it as
a proposed improvement rather than dressing it up as a capability.

The system is one person's pipeline for turning original research, software, and a
knowledge graph into a structured, interconnected education platform — and then into
short narrated videos that point back at the material. It lives across a few
repositories; none of them is a single monolith, and that is the point.

## The shape of the system

There are five distinct machines in the loop, and it matters that you keep them
separate:

1. **Source and research** — markdown articles, GitHub repositories, a book, and a
   machine-readable corpus of all of it.
2. **Knowledge graph** — typed edges between articles, projects, concepts, chapters,
   and claims, *computed* from data rather than asserted.
3. **Curriculum** — a six-stage progression over the video series, with per-lesson
   pedagogy (objective, audience, difficulty, concept slugs, chapter numbers).
4. **Media production** — deterministic frames, generated atmosphere plates,
   cloned-voice narration, verification by transcription, a measured timeline, a
   render, and QC on the *delivered* file.
5. **Publication and the site** — a YouTube upload with explicit per-video
   authorization, and a `/learn` page plus per-lesson pages generated from a
   registry that is itself generated.

The connective tissue is a set of registries and manifests: each stage writes an
artifact the next stage consumes, and a failure at any stage stops the batch. The
central design rule, repeated in the code, is: **never trust a stage's exit code;
probe the artifact it produced.** A script that says "done" is not evidence. An
ffprobe'd duration, a transcription that matches the script, a correlation between
the delivered audio and the source take — those are.

Let me walk it stage by stage, with inputs, processing, tools, outputs, storage,
handoff, and validation at each step.

## Stage 0 — Source discovery and selection

**Input.** Public markdown articles live in the site repo at
`content/research/*.md`. Repositories are enumerated with the GitHub CLI
(`gh repo list`, authenticated as the site owner; hundreds of public repos are
enumerable). The book is a manuscript. A machine-readable mirror of the whole
corpus is published at `/agents/catalog.json` (articles, projects, concepts, paths,
chapters), `/agents/graph.json` (typed edges), `/agents/book.json`,
`/agents/claims.json`, and `/llms-full.txt`; those were downloaded into the studio's
`source_data/` as the working copy.

**Processing.** Selection is deliberate: an article becomes source material when it
carries a subject the curriculum teaches and a verifiable claim structure. The
studio keeps a `SOURCE_INVENTORY.md` and a `MISSION.md` that state the intent, and
each episode's `episode.json` names its sources explicitly rather than guessing.

**Tools.** `gh` CLI for repositories; the site's own `/agents/*` endpoints and
`/research/<slug>.md` mirror for article bodies; web search/extract for offline
reasoning support.

**Output.** A per-episode source list: article URLs, repo URLs, concept page URLs,
the book link, and a free-chapter link — all stored in `episode.json` under
`sources`.

**Storage.** `production/CS-NNN/episode.json` is the single authority for an
episode. `source_data/` holds the downloaded corpus mirror.

**Handoff.** The episode file is consumed by every downstream stage (frames, plates,
narration, timeline, render, QC, packaging).

**Validation / failure handling.** The registry generator (`gen_learn_ts.py`) runs a
fail-closed join: every catalog episode must have a lesson-database record, every
concept slug must match a shape, every chapter reference must parse to an integer
1–24, and the publication flags must agree between catalog and database. A broken
join fails loudly instead of emitting a half-populated registry.

> **Honest note on "LLM script generation."** There is no automated script-writer in
> the repo. The `episode.json` — the lines, shots, frame specs, and source list — is
> *authored* (with the local model used as a scripting assistant, per the environment
> inventory). The deterministic stages consume that authored file; they do not
> invent the script. Treating "the model writes the script" as an automated step
> would be false. (Proposed improvement: a reviewed, deterministic script-drafting
> stage that emits a candidate `episode.json` for human sign-off, rather than an
> implicit assistant behavior.)

## Stage 1 — The knowledge graph (computed, never invented)

**Input.** The same corpus: articles, projects, concepts, chapters, claims, and the
book.

**Processing.** The site computes its graph in `src/lib/relations-core.ts`, and that
single implementation backs both `/agents/graph.json` and the site auditor — so the
exported graph and the audited graph cannot drift. Edges are typed and carry a
stable id, a lifecycle status, a verification status, and provenance (declaring
file, generator, reason, modification fingerprint). The vocabulary includes
`implements` (project → concept), `documents` (article → project),
`prerequisite_for` (consecutive learning-path steps),
`chapter_covers` (chapter → article), and `recommends_reading` (chapter → article).

**The rule that matters.** A relationship is either *computed* from data or
*verified* against source — never inferred from keyword overlap. This is enforced
concretely: `chapter_covers` is declared and validated but is intentionally **empty
(0 entries)**, because the manuscript does not reproduce individual articles, so no
"this chapter covers this article" claim can be verified. `recommends_reading` is
curated by hand, each entry naming the chapter section that carries the subject so
the claim is checkable. Proposed edges live in a separate `proposed` bucket and
never enter the authoritative graph. An edge type with no data source is reported
as *absent*, not fabricated.

**Storage.** `src/lib/relations-core.ts` (the implementation), `taxonomy.ts`
(concepts and their tag aliases), `chapters.ts` (the 24 chapters), and the generated
`/agents/graph.json`.

**Handoff.** The graph feeds the `/graph` explorer, the `/learn` explorer (which
adds lesson nodes computed from the registry), and the auditor.

**Validation / failure handling.** The auditor reports absent relations honestly
rather than inventing them; tests assert edge endpoints resolve and that no object
is interpolated into an id (a real bug this caught: a chapter *object* was once
interpolated into a node id as `chapter:[object Object]`, fixed and now
regression-gated).

> **Scope correction, stated plainly.** `ganymede`, `rathnone`, and
> `ai-research-engine` are *separate* systems — the historical book compiler, the
> agent control plane, and the research engine respectively. They are not the graph
> that powers `/learn` and `/graph`; that graph is computed in the site repo from
> the site's own data. Conflating them would be wrong, so I keep them distinct here.

## Stage 2 — Curriculum: topics, sequences, and the generated registry

**Input.** The published/in-production video catalog (`VIDEO_CATALOG.json`) and a
lesson database (`lessons/LESSON_DATABASE.json`).

**Processing.** The catalog holds publication facts (id, title, series, status,
YouTube URL, duration, sources, repos). The lesson database holds pedagogy
(objective, audience, difficulty, concept slugs, chapter numbers). These are
*merged*, not duplicated, by `production/studio/gen_learn_ts.py` into the site's
`src/lib/learn.ts`. The six teaching stages are mapped onto the studio's six series
(A→1 Understanding AI, C→2 Computational Sovereignty, B→3 Governed Intelligence,
D→4 Knowledge Engineering, E→5 Building Autonomous Systems, F→6 Engineering
Demonstrations). Ordering and resolution helpers live in `src/lib/curriculum.ts`.

**Tools.** Python (the generator), TypeScript (the site registry and the curriculum
helpers).

**Output.** `src/lib/learn.ts` — an `EPISODES` array where each entry carries
publication facts *and* pedagogy, plus `episodesBySeries`, `episodeById`, and the
curriculum ordering/resolution helpers.

**Storage.** The studio JSON files (source of truth) and the generated `learn.ts`
(site consumer). A stale registry is treated as a defect, which is why the file says
"do not edit by hand."

**Handoff.** The `/learn` page and the `/learn/[id]` pages consume `EPISODES` and
the curriculum helpers; the graph explorer consumes a `learnExplorerInput` built
from the same registry.

**Validation / failure handling.** The fail-closed join described above. Tests
assert unique ids/titles, real YouTube ids, one stage per episode, resolution
integrity, and a deterministic bidirectional total order.

> **How to add a lesson without rebuilding the platform.** You do not touch the
> page. You add/complete a catalog entry and a lesson-database record, run
> `gen_learn_ts.py`, and the registry, the stage placement, the per-lesson page,
> and the explorer nodes all follow. The generator validates the join, so a
> half-filled record fails instead of shipping broken. That is the whole reason the
> registry is generated.

## Stage 3 — Script, frames, and plates (the visual layer)

An episode is described by `episode.json`, which contains: the narrated `lines`
(id, text, max duration), the `shots` (id, source, optional line, min duration,
optional typed-line spec), the deterministic `frames` (id, kind: text/diagram/
terminal/infographic/endcard, and a spec), optional AI `plates`, the `sources`, and
a CTA. For example, CS-002 ("The Model Proposes, the Machine Decides") is seven
narrated lines over eight shots, where the technical content is carried by
deterministic frames — a terminal showing the four-operation allowlist, a diagram
of MODEL → BOUNDARY → EXECUTOR → RECORD, and endcard — not by generated footage.

**Deterministic frames (`frames.py`, `design.py`).** Frames are rendered with PIL
at 1080×1920 using the book's palette, sampled from the cover. Five kinds: text
(hook/takeaway), diagram (box/arrow chains, stacks, node graphs), terminal
(monospace with real captured output), infographic (big sourced numbers), and
endcard (series identity + book + free-chapter links). Frames are deliberately
**not** graded, grained, or blurred — diagram labels must stay pixel-crisp, because
"a diagram that mislabels the architecture is worse than none." Each frame carries
a series tag ("COMPUTATIONAL SOVEREIGNTY · CS-NNN").

**AI plates (`gen_stills.py`, Qwen Image Studio on `:8787`).** Atmosphere plates
come from a local image model (Qwen Image, mflux backend, weights present on disk)
via a form-encoded `/api/generate` (mode/prompt/seed/steps/guidance/width/height/
low_ram), polling `/api/jobs/{id}` until `state: done`. There is a hard constraint:
**one plate per server lifetime while a large LLM is resident** (memory-kill on the
second job), so the proven loop starts the server, runs one job, and tears it down
(`run_plate_loop.sh`). Known defect, documented not hidden: persistent UI chrome
survives hardened no-UI wording, so the fallback is a local dim+blur in the grade —
accepted and documented, not re-rolled.

**Important distinction.** The *technical* instructional content is deterministic
(rendered frames). Only the atmospheric plates are AI-generated. This matters for
reproducibility and for honesty: you can regenerate every diagram exactly; you
cannot regenerate a plate byte-for-byte without the same seed and model, and the
pipeline treats the plate as a graded asset, not as content.

**Tools.** Python/PIL/numpy for frames; the local Qwen Image service for plates;
ffmpeg for image handling.

**Output.** `assets/frames/*.png` (deterministic) and `assets/stills/*.png` (AI
plates, one per job, with a manifest of job ids and seeds).

**Handoff.** `render_video.py` consumes both: plates get graded+grained, frames
stay crisp.

**Validation / failure handling.** A vision pass on rendered frames catches numeric
QC misses (in practice, an endcard title overflow and a graph-label collision were
both caught here before render). Plate submission recovers the newest job if a poll
loses race, and refuses if the server holds the wrong model variant.

## Stage 4 — Narration (TTS), and the voice question

**Input.** The authored `lines` from `episode.json`, and a voice clip.

**Processing.** Synthesis calls a local Qwen3-TTS service (`:7860`, Flask +
waitress, MLX backend, model `Qwen3-TTS-12Hz-1.7B-Base-4bit`) with zero-shot
voice cloning via a reference audio file. The studio's narration script posts to
`/api/generate` with `{text, voice_file, speed}` and receives a `file_id`; the wav
lands in the vox `outputs/` directory. Inference is serialized behind a lock (the
MLX model is not thread-safe); a busy server returns 503, which is retried with
backoff. A **runaway-duration guard** rejects takes that are too long (engine
hiccup or looped generation) and re-rolls them with the same voice — the voice is
a series constant.

**Voices — an important honesty point.** The environment contains several cloned
voices: `Me.wav` (the author's own voice, used for this series' narration),
`ryan.wav` (the viral-lab series voice), and others. `chris.wav` also exists in the
voice library — but the environment inventory explicitly marks it **"DO NOT USE —
real person's asset, other work."** So the correct statement is: the series uses the
author's own cloned voice (`Me.wav`); `chris.wav` is present on disk but is not
used and must not be used for this work. Any documentation that implies `chris.wav`
is part of this pipeline would be inaccurate.

**Output.** `audio/narration/L##.wav` per line plus a `manifest.json` recording
voice, durations, text, and file ids, with atomic rewrites (tmp + replace).

**Handoff.** `verify_takes.py` consumes the manifest and the scripted text; the
timeline consumes the measured durations.

**Validation / failure handling.** Every take is transcription-verified before the
timeline is built (next stage). A runaway take is re-rolled up to three times, then
fails the line. Missing takes fail the build.

## Stage 5 — Verification by transcription (the only check that hears the take)

**Input.** The narration manifest and the scripted text.

**Processing.** `verify_takes.py` runs the vox venv's STT model
(`whisper-large-v3-turbo-asr-fp16` via mlx_audio) over each take and computes
word overlap against the script. It normalizes number *form* (scripts spell numbers
out; whisper writes digits) via a word-number converter on both sides before
tokenizing, so the comparison measures language, not spelling. A word overlap
≥ 0.70 passes. This is described in the code as "the only check that hears the
take."

**Output.** A pass marker (`verify_ok.json`) per episode, or a hard failure.

**Handoff.** `run_batch.sh` skips TTS/verify if the marker is present; otherwise
it runs them and refuses to continue on failure.

**Validation / failure handling.** The 0.70 threshold and the number normalization
are deliberate: without them, correct speech fails on formatting, and with a too-
low threshold, wrong speech passes. Failed fetches and takes are errors, not zeros.

## Stage 6 — Timeline (measured takes are the only timing authority)

**Input.** `episode.json` shots and the narration manifest (measured durations).

**Processing.** `build_timeline.py` reads each line's *measured* audio duration
(via ffprobe) and floors any shot carrying a line at `line_dur + 0.35s`. If the
total exceeds the target, it scales shots down — but never below a spoken shot's
line floor; if scaling would, the target grows instead. Rounding slip is folded
into the last shot. The actual total becomes the duration contract.

**Why this matters.** Captions and cuts are derived from measured takes, not from
estimates. If you time from a guess, the captions drift and the QC correlation
fails for reasons that look like audio bugs but are scheduling bugs.

**Output.** `storyboard/timeline.json` (shots with starts, durations, line
durations, typed-line windows) and the total.

**Handoff.** `build_audio.py`, `render_video.py`, and `qc.py` all consume the
timeline.

**Validation / failure handling.** Missing takes abort ("run gen_narration
first"). The re-floor after scaling is the specific guard against desync.

## Stage 7 — Audio build and master

**Input.** The timeline, the narration takes, and a quiet room-tone bed.

**Processing.** `build_audio.py` decodes each 24 kHz take, resamples to 48 kHz,
peak-normalizes it, and places it at `shot.start + 0.2` into a 48 kHz timeline that
also contains a faint constant room-tone bed. It self-checks that the decoded
duration matches the manifest claim (a resample mismatch aborts). A 0.35s tail fade
is applied. `master_audio.py` then applies **one static gain** that is true-peak
safe — `min(target − incoming, ceiling − incoming)` — with **no** loudnorm or
limiter chain.

**The bug that rule bought.** Batch-1 finding D-009: a loudnorm/limiter chain
over-limited voice peaks and scrambled the waveform while the envelope still
matched (delivered-vs-take correlation collapsed to ~0.09). The fix was to remove
the dynamics chain entirely and use a single static, true-peak-safe gain. This is
the kind of "each rule bought with a defect" that the pipeline document records.

**A subtlety worth knowing.** The takes arrive quiet (~0.21 peak). Peak-normalize
before mixing; and the resample ratio is `len * SR/sr` — the inverted ratio is the
"helium bug" (pitch up, duration crushed). The QC stage independently correlates
the delivered audio against the correctly-resampled take, so a rate error cannot
ship.

**Output.** `audio/master_raw.wav` and `audio/master.wav`.

**Handoff.** `render_video.py` muxes the mastered audio with the video.

**Validation / failure handling.** Resample mismatch and empty decodes abort. The
QC correlation (next stage) is the independent proof the master landed correctly.

## Stage 8 — Render (frame sequence)

**Input.** The timeline, deterministic frames, AI plates, and mastered audio.

**Processing.** `render_video.py` renders a 1080×1920@30 frame sequence with ffmpeg:
AI plates are graded (shadow/highlight color grading) and given a light grain and a
soft final blur, while deterministic frames are left crisp; Ken Burns zoom applies
to plates only; frames hold static. It burns bottom-third captions and "typed" line
animations (with a pre-render arithmetic check: chars/rate + offset + 1.5s hold must
fit the shot). Dissolves are 0.5s. It emits `video/*_v1.mp4` (h264+aac).

**Tools.** Python/PIL/numpy for compositing, ffmpeg for encoding.

**Output.** The delivered MP4 per episode.

**Handoff.** `qc.py` measures the *delivered* file (not the render inputs).

**Validation / failure handling.** The typed-line arithmetic is checked before
render to avoid silent short holds. The renderer warns (not fails) when a typed line
won't fit, and QC is the real gate.

## Stage 9 — QC on the delivered artifact

**Input.** The delivered MP4, the timeline, and the narration manifest.

**Processing.** `qc.py` measures the actual file, five ways:

1. **Container** — duration within ±0.6s of the timeline total; 1080×1920@30;
   h264+aac.
2. **Frames** — decoded at each shot midpoint; mutually distinct; none black.
3. **Audio** — narration RMS above a floor; gap shots near-silent; and, critically,
   a **correlation between each delivered line window and the correctly-resampled
   take > 0.7**. This single check catches both helium-rate errors and stale-audio
   bugs by construction. (The alignment must match exactly — `build_audio` places
   at `start+0.2` — because speech waveforms are not shift-invariant; a measurement
   offset, not an audio defect, would otherwise decorrelate them.)
4. **Captions** — bright-pixel count in the subtitle band on every captioned shot
   (needs > 800).
5. **Typed lines** — band difference late-vs-early inside the same shot (feature
   on/off; needs > 500 px).

A vision pass on rendered frames supplements numeric QC (it caught two real defects
in batch 1). Only on full pass does `qc.py` write `qc_pass.json`.

**Output.** `video/qc_pass.json` on success; non-zero exit and no marker on failure.

**Handoff.** `upload.py` refuses to run without the QC-pass marker. This is the
gate between "we made a video" and "we may publish it."

**Validation / failure handling.** Every threshold is a number in the code, and the
correlation check is the one that makes stale or mis-rateed audio unshippable. The
overall rule: never trust a stage's exit code; probe the artifact.

## Stage 10 — Packaging (and what "publish" actually means)

**Input.** The QC-passed MP4, `episode.json`, and the source list.

**Processing.** `make_packages.py` stages a `deliverables/` folder per episode: the
verified MP4 (copied, never the work file), a `cover.jpg` (a frame at t=1.0s), and a
`publishing_copy.md` with per-platform titles/captions/pinned comments, source
links, UTM tracking parameters per platform, and an AI-disclosure line. It records
the honest constraints: Amazon links carry no tracking claim (no Associates ID, so
a click is not a sale and is never reported as one).

**Output.** A storable, human-ready package per episode.

**Handoff.** `yt/upload.py` uploads the packaged MP4 (next stage).

**Validation / failure handling.** Packaging refuses if there is no staged render.

### Publishing to YouTube (API — with a real limitation)

**Input.** The packaged MP4, `episode.json`, and the channel owner's OAuth token.

**Processing.** `yt/upload.py` uses the YouTube Data API v3 with an OAuth token
(`token.json`, refreshed; scopes `youtube.upload`, `youtube.readonly`,
`youtube.force-ssl`). It **refuses unless invoked with `--authorized` for that
specific episode** — the channel owner's standing rule is that publication is their
act, and `--authorized` is the machine-readable form of that authorization. It also
refuses without a QC-pass marker. It sets title, description (source links + AI
disclosure), categoryId **28 (Science & Technology)** — correcting the manual
batch-1 mistake that landed uploads in Music — and sets
`containsSyntheticMedia: true` (the platform's AI-content disclosure). On success
it prints the Shorts URL, which is recorded in `VIDEO_CATALOG.json` and appended to
`EXPERIMENT_LOG.jsonl`.

One-time setup: enable YouTube Data API v3 in a Google Cloud project, configure an
OAuth consent screen with the upload/read scopes, create a Desktop-app OAuth client
(`client_secret.json`), and run `oauth_login.py` once to cache `token.json`. Tokens
live in that directory and must never be committed.

**Observation.** `yt/measure.py` runs hourly from cron and appends due public-metric
windows (1/24/72/168/672h from each upload date) to
`production/CS-NNN/analytics/observations.jsonl`. Public scrape yields views only;
retention/sends stay MISSING until channel-auth metrics exist. Failed fetches are
error rows, never zeros — missing beats imputed.

**The real limitation (D-012).** There *is* an API path and it is used — I was
wrong earlier to say publishing is manual. The genuine constraint is **quota/account
verification**: after 10 API uploads to the channel in one day, an unverified
account returns `400 uploadLimitExceeded`. Batch 3 (CS-103/105/106/107/110) was
produced, QC+vision PASS, and packaged, and its uploads are *staged, not lost*,
pending the channel owner completing account verification (phone) at YouTube. So the
accurate statement is: autonomous-per-video upload is implemented and gated on
explicit per-video authorization and QC; the remaining blocker is a platform
quota/verification cap, not a missing integration.

**Output.** Published YouTube videos (public or private), recorded URLs, and
analytics observation rows.

**Handoff.** The catalog's YouTube URLs feed `/learn`; `measure.py` feeds the
analytics ledger.

**Validation / failure handling.** Per-video `--authorized`, QC-pass marker, and a
correct category/synthetic-media flag are all enforced in code. Quota failures are
honest staged states, never silent successes.

## Stage 11 — The `/learn` page: generation, structure, deployment

**Input.** The generated `src/lib/learn.ts` (registry) and the curriculum helpers,
plus the site's existing relation graph, taxonomy, and chapters.

**Processing.** The `/learn` page is a Next.js App Router route. It reads the
registry, renders a strong intro, a measured figure row, the six-stage progression,
per-stage sections with lesson cards (each with objectives, source links, concept
and chapter links, and an in-page player where published), and a book section. It
embeds a knowledge-graph explorer scoped to the curriculum: `learnExplorerInput`
assembles lesson nodes (from the registry) plus the real concepts/articles/projects/
chapters and the authoritative edges, and `buildExplorerData` feeds the shared
`GraphExplorer` component. Lesson nodes are additive — when no lessons are supplied
the `/graph` experience is unchanged (gated by a test). Per-lesson pages
(`/learn/[id]`) are statically generated from `generateStaticParams` and carry
VideoObject + BreadcrumbList JSON-LD, the learning objective, sources, repos,
chapters, concepts, and prev/next across the full curriculum.

**How the page is built and deployed.** It is static/SSG where possible; the sitemap
includes `/learn` and every lesson route; the route manifest enumerates the lesson
family; and production deploys via the established push-to-main flow, after which a
smoke workflow waits for propagation and checks the live site. The registry being
generated means new lessons propagate without hand-editing the page.

**Data structures.** `LearnEpisode` (id, title, series, status, youtube id/url,
duration, upload date, sources, repos, objective, audience, difficulty, concepts,
chapters). The curriculum helpers provide stage definitions, ordering, resolution,
and a deterministic order fingerprint. The explorer input is a pure function of the
registry + site URL, which is why it is testable under plain `node --test` (no Next
aliasing).

**Validation / failure handling.** Build validators check the sitemap against
prerendered pages and fail on count mismatch (this caught and fixed a real
break: `/learn` had shipped without the five-surface treatment, so the build was
failing before). Route parity and conformance/audit gates run in CI. Tests cover
registry invariants, curriculum ordering, graph-edge integrity (no `[object
Object]`), and progress logic. The page was verified in a real browser: all routes
render, the graph mounts with lesson nodes, the progress toggle works, and there
are no stray object interpolations.

**Progress tracking.** Local only: a `localStorage` key, a pure
parse/serialize/toggle core, and a hydration-safe `useSyncExternalStore` component.
No account, no network transmission.

**Deployment status.** The `/learn` platform and this pipeline's site integration
were built, tested (208 tests passing), and deployed; the live `/learn` and lesson
routes return 200, a bogus lesson returns 404, and the sitemap lists the lessons.
(One pre-existing, site-wide issue remains and is honest to name: a shared-header
"Get the book" CTA overflows by a few pixels at exactly 1024px on every page
including `/` — not introduced here, and fixing the global header risks every page,
so it is flagged for a separate, ratified change rather than patched blind.)

## How the pieces connect (the actual diagram)

Mermaid is not rendered by this site's markdown pipeline, so the diagram is given
as source you can drop into any Mermaid-capable viewer. Solid arrows are automated
stages; the diamond is a human gate; dashed are external services or manual steps.

```mermaid
flowchart TD
  subgraph SRC["1. Source & research"]
    A[Markdown articles<br/>content/research] --> B[Repo enumeration<br/>gh CLI]
    B --> C[Book manuscript]
    C --> D[Corpus mirror<br/>/agents/* + /llms-full.txt]
  end

  subgraph KG["2. Knowledge graph (computed)"]
    D --> E[relations-core.ts<br/>typed edges + provenance]
    E --> F[/agents/graph.json/]
    E --> G[Auditor<br/>reports absent, never fakes]
  end

  subgraph CUR["3. Curriculum (generated)"]
    H[VIDEO_CATALOG.json<br/>publication facts] --> I[gen_learn_ts.py<br/>fail-closed join]
    J[LESSON_DATABASE.json<br/>pedagogy] --> I
    I --> K[src/lib/learn.ts]
    K --> L[curriculum.ts<br/>6 stages + order]
  end

  subgraph MEDIA["4. Media production (per episode)"]
    M[episode.json<br/>authored script/shots/sources] --> N[frames.py<br/>deterministic PNGs]
    M --> O[Qwen Image :8787<br/>atmosphere plates]
    M --> P[Qwen3-TTS :7860<br/>Me.wav narration]
    O --> Q[verify_takes.py<br/>whisper STT ≥0.70]
    P --> Q
    Q --> R[build_timeline.py<br/>measured takes = authority]
    R --> S[build_audio.py + master_audio.py<br/>48k, single static gain]
    S --> T[render_video.py<br/>1080x1920@30]
    T --> U[qc.py<br/>5 checks on delivered mp4]
    U -->|PASS| V[make_packages.py<br/>deliverables/]
    U -->|FAIL| X[stop; no publish]
  end

  subgraph PUB["5. Publication & site"]
    V -->|per-video --authorized| Y[YouTube Data API v3<br/>upload.py]
    Y --> Z[Published video + analytics<br/>measure.py cron]
    K --> AA[/learn + /learn/[id] pages<br/>generated registry]
    E --> AA
    AA --> AB[Deploy: push to main<br/>smoke verifies propagation]
  end

  J -.->|human curation| I
  M -.->|human/LLM authoring| N
  Y -.->|platform quota cap D-012| X
  C -.->|book links, curated| KG
```

Legend: boxes are automated stages; the diamond `F`/gates are human or validation
boundaries; dashed lines are manual curation, authoring assistance, or external
constraints.

## Reproducing it: an implementation blueprint

This is the part an independent agent or engineer can actually work from. Paths are
as they exist on the build machine; adjust home/tool paths to yours.

### Hardware and software

- Apple Silicon Mac (the verified build was an M4 Pro, 48 GB unified memory, macOS
  27.x). 48 GB matters because only one model server is resident at a time.
- Python 3.12 (vox venv) and system python3 for the studio scripts; Node 22 for the
  site; ffmpeg/ffprobe 8.x at `/opt/homebrew/bin`.
- Ollama (local LLM, `:11434`) for reasoning/scripting assistance.
- The vox app (Qwen3-TTS, `:7860`) and the Qwen Image Studio (`:8787`), each started
  on demand; one resident at a time.

### Models and weights (verified present)

- LLM: `qwen4:35b-a3b-nvfp4` (35B MoE, 32K ctx, MLX, ~31 GB) and `llama3.2:3b` for
  cheap tasks.
- TTS: `mlx-community/Qwen3-TTS-12Hz-1.7B-Base-4bit` via vox; STT
  `whisper-large-v3-turbo-asr-fp16`.
- Images: Qwen Image (mflux), weights `qwen-image-2.1-turbo-q8` (~17 GB) present.

### API integrations and auth

- YouTube Data API v3 + OAuth (Desktop client), scopes `youtube.upload`,
  `youtube.readonly`, `youtube.force-ssl`; token cached, never committed. Upload
  requires per-video `--authorized` and a QC-pass marker.
- GitHub CLI authenticated for repo enumeration.
- No cloud LLM or image API is required by the studio; everything local.

### Repository organization

```
site-code/                 # Next.js site: /learn, /graph, /blog, /agents, book
  content/research/*.md    # articles (frontmatter: title, date, tags, description…)
  src/lib/learn.ts         # GENERATED registry (do not hand-edit)
  src/lib/curriculum.ts    # 6 stages + ordering/resolution
  src/lib/learn-graph.ts   # pure explorer input (registry + graph + site url)
  src/lib/relations-core.ts# computed graph (backing /graph + auditor)
  src/lib/taxonomy.ts      # concepts + tag aliases
  src/lib/chapters.ts      # 24 chapters
  src/app/learn/           # hub + [id] lesson pages
comp-sovereignty-studio/   # the media pipeline
  VIDEO_CATALOG.json       # publication facts (source of truth)
  lessons/LESSON_DATABASE.json  # pedagogy (source of truth)
  production/CS-NNN/       # per-episode work + deliverables
    episode.json           # authored script/shots/frames/plates/sources
    assets/frames|stills/  # deterministic frames | AI plates
    audio/narration/       # TTS takes + manifest
    storyboard/timeline.json
    audio/master.wav
    video/*.mp4, qc_pass.json
    deliverables/          # packaged mp4 + cover + publishing_copy.md
  production/studio/       # the stage scripts + run_batch.sh + yt/ (upload)
  source_data/             # downloaded corpus mirror
```

### Input/output directory structures

Per episode, the authoritative input is `episode.json`. Stages write into stable
subdirectories (`assets/`, `audio/narration/`, `storyboard/`, `video/`,
`deliverables/`), each with a manifest or marker that the next stage and the
orchestrator check. Idempotency is via markers/manifests (`verify_ok.json`,
`qc_pass.json`, narration/stills manifests): re-running a completed stage skips.

### Data schemas (essentials)

`episode.json` (abridged): `{ id, title, series, target_s, voice, lines:[{n,text,max_s}],
shots:[{id,src,line?,min,typed?}], frames:[{id,kind,spec}], plates:[{id,prompt,seed}],
sources:{articles[],repos[],concepts[],book,free_chapter,site}, cta }`.

`LESSON_DATABASE.json` lesson record: `{ id, objective, audience, difficulty,
concepts:[slugs], chapters:["N. title…"], published }`.

`VIDEO_CATALOG.json` video record: `{ id, title, series, published, youtube_url,
duration_s, upload_date, source_articles[], repos[] }`.

`timeline.json`: `{ total, shots:[{id,start,dur,line?,line_dur?,typed?}] }`.

`narration/manifest.json`: `{ voice, clips: { "L##": {n,path,file_id,voice,duration,text} } }`.

### Pipeline orchestration

Run a batch (memory choreography is mandatory — one model server at a time):

```bash
cd ~/Projects/comp-sovereignty-studio
bash production/studio/run_batch.sh CS-002 CS-003   # frames → plates → TTS/verify → build → render → QC
```

The orchestrator order: frames (no server) → unload Ollama → QIS plate loops (one
plate per lifetime) → stop QIS, start vox, TTS, whisper-verify, stop vox → per
episode timeline → audio → master → render → QC. It logs to
`production/batch_<timestamp>.log` and stops the batch on the first stage failure.

Individual stages (from `production/studio/`):

```bash
python3 frames.py            production/CS-002
python3 gen_stills.py        production/CS-002 --only P1
python3 gen_narration.py     production/CS-002
~/Documents/Projects/vox/venv/bin/python verify_takes.py production/CS-002
python3 build_timeline.py    production/CS-002
python3 build_audio.py       production/CS-002
python3 master_audio.py      production/CS-002
python3 render_video.py      production/CS-002
python3 qc.py                production/CS-002
python3 make_packages.py     CS-002
```

Then, with per-video authorization and a QC pass:

```bash
cd production/studio
../../.venv-yt/bin/python yt/upload.py CS-002 --authorized
# private first:  ... upload.py CS-002 --authorized --privacy private
```

Regenerate the site registry after any catalog/database change:

```bash
python3 production/studio/gen_learn_ts.py   # writes site src/lib/learn.ts, validates join
```

### Video production workflow

Author `episode.json` (lines, shots, deterministic frame specs, optional AI plates,
sources). Run the batch. Inspect the QC report (especially the audio correlation and
the typed-line band diff). If QC fails, fix the cause and re-run that stage — do
not "fix" the QC threshold. Package, then upload with per-video authorization. The
visual rule: technical frames are deterministic and crisp; AI plates are atmospheric
and graded; never blur a diagram you need people to read.

### Website integration

1. Ensure `src/lib/learn.ts` is regenerated and committed (it is generated; a stale
   registry is a defect).
2. The `/learn` hub and `/learn/[id]` pages read it; the sitemap and route manifest
   include the lesson routes (keep them in sync — the build validator enforces the
   count).
3. Ensure the explorer input (`learnExplorerInput`) is built from the registry and
   the real graph, and that `/graph` is unchanged when no lessons are supplied
   (there is a test for this).
4. Add book-chapter relations only via verified curation (`book-links.ts`), never by
   tag inference; `chapter_covers` stays empty unless you can verify a chapter
   actually covers an article.

### Deployment

Commit to the site repo, push to `main` (the established production trigger), and
let the platform build. Then run the smoke check against production and confirm the
live routes (`/learn`, a lesson, a bogus lesson → 404, `/graph`, `/`). The
`validate:build` gate fails if the sitemap URL count and prerendered page count
disagree, so route/sitemap drift is caught before deploy.

### Testing and verification

- Unit/integration tests (`node --test`): registry invariants, curriculum ordering,
  graph-edge integrity (no object interpolation, chapter ids valid), progress
  logic, and the explorer-input purity.
- Build validators: content, sitemap/page count, route parity, conformance, audit.
- Real-browser checks: routes render, graph mounts with lesson nodes, progress
  toggles, no console errors, no horizontal overflow at the widths you care about.
- Media QC: the five delivered-file checks plus the vision pass; the audio-vs-take
  correlation is the one that proves the master landed.

### Common failure modes and recovery

- **Resample mismatch / helium audio.** Cause: inverted `len*SR/sr` or a stale take.
  Recovery: re-run `gen_narration`/`build_audio`; QC correlation will catch it.
- **Runaway TTS take.** Cause: engine hiccup/loop. Recovery: the script re-rolls
  with the same voice; if it persists, fix the line or the server.
- **QC fails on correlation.** Likely cause: audio placed at a different offset than
  the QC window assumes, or a rate error. Check the alignment constant, not just the
  audio.
- **Typed line won't fit.** Cause: too many chars for the shot. Recovery: lengthen
  the shot or shorten the text (the pre-render check warns).
- **Plate job lost / wrong variant.** Recovery: `gen_stills.py` recovers the newest
  job; it refuses if the server holds the wrong model — restart the server (one
  plate per lifetime).
- **Upload refused.** Cause: missing `--authorized` or no `qc_pass.json`, or quota
  (`uploadLimitExceeded`). Recovery: get per-video approval, confirm QC, or wait out
  the quota / complete account verification; the uploads stay staged, not lost.
- **Stale learn registry.** Cause: catalog/DB changed but `gen_learn_ts.py` wasn't
  run. Recovery: run the generator (it validates the join).
- **Build fails on sitemap/page count.** Cause: a route added without sitemap/
  manifest coverage. Recovery: update both, re-run `validate:build`.

## Limitations and unresolved problems (stated honestly)

- **No automated script writer.** `episode.json` is authored (with the local model
  as an assistant). A deterministic, reviewed draft stage is a proposed improvement,
  not a present capability.
- **Quota/verification cap on uploads** (D-012): unverified accounts hit a daily
  upload limit; staging is not publishing. Account verification or a quota plan is
  required for sustained autonomous publishing.
- **Analytics are partial.** Public scraping yields views; retention/sends stay
  MISSING until channel-auth metrics exist. Missing is reported as missing, never
  zeroed.
- **AI plates are not byte-reproducible** without seed/model pinning, and they carry
  a known defect (UI chrome surviving no-UI wording) handled by a documented
  dim+blur fallback. Technical frames are deterministic; plates are not content.
- **`chris.wav` is present but forbidden** for this work (real person's asset). Any
  reuse requires that person's consent; the series does not use it.
- **No faster-whisper in system python;** take verification depends on the vox STT
  model. No asciinema, so terminal demos are deterministic rendered output, never
  captured footage.
- **Book-chapter links are curated, not inferred.** `chapter_covers` is empty by
  design (the manuscript doesn't reproduce articles); `recommends_reading` is
  hand-curated with checkable reasons. Adding links requires verification, not tags.
- **A pre-existing site-wide header overflow** at exactly 1024px (the "Get the
  book" CTA) affects every page including `/`; it is flagged, not patched, because
  fixing the global header risks all pages.
- **One model server at a time** is a hardware reality (48 GB), not a choice; it
  constrains batch throughput.

## Recommended improvements to make the pipeline more reproducible

1. Add a deterministic, reviewed script-drafting stage that emits a candidate
   `episode.json` for human sign-off — replacing implicit assistant behavior with
   an explicit, testable step.
2. Pin and record the exact image model + seed + prompt per plate, and store the
   rendered plate hash, so plates become reproducible artifacts (or are explicitly
   labeled non-reproducible atmospheric assets).
3. Add channel-auth metrics so retention/sends are measured rather than MISSING.
4. Implement account-verification/quota handling as a first-class staged state, so
   "blocked by quota" is a first-class outcome with an automated retry schedule,
   not a manual note.
5. Add a CI job that runs the full per-episode QC on a sample and fails the build
   when a delivered artifact regresses, closing the loop from production back to the
   repo.
6. Introduce a reviewed "promote to package" gate that requires a human approval
   token stored alongside the QC marker, making the authorization machine-checked
   end to end.

## Why this matters

The point is not "AI made a video." The point is that a single person, using locally
controlled models and autonomous agents, can operate a *continuous publishing and
education system*: original research becomes structured knowledge; the knowledge
becomes a curriculum; the curriculum becomes narrated, verified media; the media
points back at the sources; and the site turns all of it into an interconnected,
browsable curriculum. Each handoff is validated against an artifact, not a claim,
and the human owns the irreversible acts (authorization to publish). That is the
difference between a collection of AI tools and a production system.

The same architecture adapts: swap the domain (the corpus, the concepts, the
chapters, the frame palette) and the pipeline recomposes. The invariants — compute
the graph, generate the registry, measure the takes, verify the delivered file,
gate the publish on authorization — are domain-independent. That is what makes it
less a one-off demo and more a blueprint.

---

*Built and verified on local hardware. Narration uses the author's own cloned voice;
technical frames are deterministic renders; atmosphere plates are locally generated.
Every claim in the videos links to its source. The book, free chapter, and the full
curriculum are linked from the learning page.*
