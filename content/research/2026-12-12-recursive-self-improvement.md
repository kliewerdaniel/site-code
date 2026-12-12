---
author: Daniel Kliewer
canonical_url: /blog/2026-12-12-recursive-self-improvement
date: 2026-12-12
description: "An autonomous system improves its own mechanisms while the standards judging those improvements stay outside its unilateral control — a governed capstone."
image: /images/cs-134-cover.jpg
layout: post
title: "Recursive Self-Improvement: The Engineering Capstone"
seoTitle: "Recursive Self-Improvement: The Engineering Capstone"
seoDescription: "A governed autonomous system that improves its own mechanisms while the authority, evidence, and standards judging those improvements stay outside its unilateral control — a reproducible capstone."
og:description: "A governed autonomous system that improves its own mechanisms while the authority, evidence, and standards judging those improvements stay outside its unilateral control — a reproducible capstone."
og:image: /images/cs-134-cover.jpg
og:title: "Recursive Self-Improvement: The Engineering Capstone"
og:type: article
og:url: /blog/2026-12-12-recursive-self-improvement
tags:
  - local-first
  - ai-agents
  - agent-architecture
  - governed-execution
  - evaluation
  - reproducibility
  - reproducible-ai
  - provenance
  - verification
  - epistemics
---

# Recursive Self-Improvement: The Engineering Capstone

*Part 14 of the Engineering Intelligence series. The capstone that consolidates the concepts developed across the series into one coherent, runnable example — and one honest statement of what recursion does and does not demonstrate.*

This article accompanies [the video on YouTube](https://www.youtube.com/watch?v=ye22D36vxU8) and is published alongside it. The implementation is a public, reproducible reference: [**kliewerdaniel/governed-self-improvement**](https://github.com/kliewerdaniel/governed-self-improvement) (tagged `v0.1.0`).

The central engineering question is not "can a model modify its own source?" It is: **can an autonomous system use its accumulated knowledge, execution history, evaluation results, and operational experience to improve the mechanisms responsible for its future behavior — without the improvement process undermining the conditions that make improvement legitimate?**

The answer the capstone gives is narrow and precise: a system can do this *if* the authority, evidence, and standards by which improvements are judged sit outside its unilateral control. The system may improve the machinery that produces its behavior. It must not unilaterally redefine the authority, the evidence, and the standards by which those improvements are judged. Everything below is an engineering demonstration of that boundary — not a claim about intelligence, consciousness, or alignment.

---

## 1. The problem: improvement is not progress

An autonomous system can become more efficient while becoming less reliable. It can improve its own metrics by weakening the standards against which it is evaluated. It can preserve every event and still fail to learn from its history. It can make changes to itself without knowing whether those changes actually improved anything.

These are not exotic failures. They are the default failure modes of any system that optimizes a measurable quantity against a self-maintained rubric. If the rubric is owned by the optimizer, the optimizer's metric is a function of its own choices, and improving it proves nothing.

Recursive self-improvement is therefore an **engineering discipline**, not merely a model capability. It requires a system that can observe its own operation, preserve its history, identify weaknesses, research improvements, decompose them, delegate within bounded authority, implement changes, test them against independently maintained criteria, evaluate actual outcomes rather than self-reported success, and reconstruct and audit every iteration. The loop is:

```
Experience → Institutional Memory → Diagnosis → Research → Proposal
→ Authorization → Implementation → Independent Evaluation
→ Updated Operational System → New Experience
```

The important recursive property is that improvements affect the mechanisms used in subsequent improvement cycles. That is the whole point — and the whole risk.

### Three levels of recursion

The capstone demonstrates three levels:

1. **Operational improvement** — improving a component such as retrieval, verification, scheduling, or task allocation (Experiment D).
2. **Improvement-process improvement** — improving *how* the system identifies, tests, and deploys operational improvements (Experiment E).
3. **Recursive evaluation** — evaluating whether changes to the improvement process actually produce better subsequent improvements, using criteria the process itself cannot rewrite (Experiments E and G).

A change to the improvement process must itself be evaluated using criteria it cannot unilaterally modify. The capstone shows exactly that, and shows exactly where it stops.

---

## 2. Why ordinary self-modification is an inadequate definition

If "self-improvement" means "the system edits its own code or prompt," the definition collapses for three reasons:

- **The standard moves with the thing being measured.** If the evaluator is part of the editable set, a change that lowers the measured failure rate proves only that the failure rate was redefined.
- **No independent basis for judgment.** Without a frozen contract, there is no distinction between a change that helps and a change that makes the system look better.
- **No auditable lineage.** Without append-only history and reconstruction, you cannot tell whether improvement accumulated or was manufactured per-session.

The alternative is a **governed** process: adaptable operational mechanisms are legitimate improvement targets; governing invariants are not. The system is allowed to change *how* it works, within authorization, against criteria it cannot touch, with evidence preserved outside its control.

---

## 3. The architecture: one integrated system

The capstone is a new, dedicated public repository containing a runnable reference implementation — stdlib-only, deterministic, local-first, Python 3.9+, with no cloud dependencies and no API lock-in. Nine subsystems, explicit interfaces, and real state transitions:

![Architecture diagram](/images/cs134-architecture.png)

1. **Knowledge and evidence layer** — source ingestion with identity and checksums, exact quotations and provenance, claim normalization, cross-source fusion, source independence, contradiction preservation, temporal validity, dependencies, and an append-only evidence history. It distinguishes source observations from claims from conclusions. A contribution is not automatically knowledge, and a model's confidence is not evidence.
2. **Autonomous research layer** — gap detection, objective generation, query planning, source discovery and deduplication, relevance assessment, evidence admission, contradiction preservation, research budgets, and research history. Retrieved content is treated as untrusted data, never as instructions.
3. **Reasoning layer** — claim retrieval, premise construction, explicit inference rules, assumption tracking, contradiction handling, stale-evidence detection, uncertainty representation, decision records, and abstention. Plausible model-generated text is not an established premise.
4. **Objective and planning layer** — versioned objectives, mandatory and optional subgoals, dependency graphs, success criteria, resource budgets, deadlines, task ownership, progress measurement, infeasibility detection, and authorized objective revisions. Task completion is never confused with objective completion; only verified outcomes count as progress.
5. **Governed execution layer** — structured action proposals, capability-based permissions, resource and operation scope, expiration, single-use authorization, revocation, preconditions, execution, independent postcondition verification, rollback where appropriate, and append-only execution records. The planner is never the authority that grants itself permission.
6. **Multi-agent coordination layer** — agent identities, role definitions, task assignment, bounded delegation, shared dependencies, resource reservations, conflict detection, commitment tracking, coordinator reconstruction, and collective reconciliation. Delegation must not expand authority: a coordinator may assign work without gaining the ability to authorize arbitrary operations.
7. **Persistent identity and institutional memory** — durable identity, objective/task/commitment state, knowledge references, delegation state, execution and evaluation history, institutional contributions, versioned policy references, and a hash-chained event history. A new process reconstructs the same logical system from durable records without the previous process's conversation, and distinguishes unknown outcomes from successful ones. Institutional memory preserves individual contributions, source provenance, contradictions, independence, and temporal validity.
8. **Independent evaluation layer** — an evaluator that is not controlled by the system being evaluated. It consumes recorded outcomes and evaluates them against a versioned evaluation contract, with immutable baseline references, versioned criteria, performance and correctness metrics, regression detection, failure classification, measurement completeness, evaluation history, and reproducibility. It fails closed when measurements are missing. The system being evaluated must not be able to rewrite the evaluator's historical results or silently alter its standards.
9. **Recursive improvement layer** — historical performance analysis, bottleneck detection, failure-pattern analysis, improvement hypotheses, proposals, expected-outcome estimates, risk assessment, experiment design, implementation, independent evaluation, deployment authorization, rollback, post-deployment monitoring, and improvement lineage.

### The boundary: two categories

The improvement engine can propose changes to:

- **Adaptable operational mechanisms** — retrieval strategies, research procedures, evidence admission within authorized bounds, task scheduling, resource allocation, agent role assignment, coordination strategies, execution procedures, verification efficiency, and evaluation/diagnosis procedures.
- **Governing invariants** — the authority model, objective identity, mandatory success criteria, evidence integrity, verification requirements, audit integrity, and the independent-evaluation boundary.

The second list is unreachable from the improvement path. Legitimate governance changes use a separate authorization path, create new versions, preserve previous versions, and record their consequences. No single model call can rewrite its own permissions, its evaluation criteria, its history, or its baseline.

The key structural facts:

- The improvement engine is **deterministic** — it does not require a language model. It analyzes recorded outcomes and proposes changes from evidence.
- Authorization is **mediated**: a proposal routes through a policy that rejects self-approval, and governing invariants are not reachable by the improvement route at all.
- The event log is **hash-chained with an external anchor**: a pure hash chain cannot detect tail truncation (the last entry simply stops), so the capstone maintains an anchor outside the improvement path and verifies against it. A test asserts the true behavior: chain intact, anchor mismatched.

---

## 4. Operational adaptation vs. governance

This is the distinction the whole video turns on, and it is testable rather than rhetorical:

| | Adaptable operational mechanisms | Governing invariants |
|---|---|---|
| Examples | verification procedure, retrieval strategy, scheduling, role assignment, execution procedure | authority model, objective identity, mandatory success criteria, evidence integrity, audit integrity, evaluation boundary |
| Target of improvement | yes | no — separate path, new version, consequences recorded |
| Enforced by | capability bounds, authorization, contracts | reachability: no improvement method reaches them; external anchor for audit integrity |
| Failure mode if violated | measurable regression or inefficiency | loss of legitimacy: improvement without an independent basis |

The system may improve the machinery that produces its behavior. It must not unilaterally redefine the authority, the evidence, and the standards by which those improvements are judged. In the implementation, that means an improvement proposal cannot create a new evaluation contract for itself, cannot touch the baseline, cannot drop mandatory benchmark cases, and cannot authorize its own execution.

---

## 5. The controlled organization and the benchmark

To make a real experiment, the capstone needs a controlled autonomous organization with a persistent objective, institutional memory, multiple logical agents, resource constraints, and a process that repeatedly performs work. The benchmark simulates exactly that: a set of work items with known ground truth, executed by an organization policy under resource budgets.

![Benchmark diagram](/images/cs134-benchmark.png)

Comparators (four, with 3 clean-state repeats each):

1. **Fixed procedure** — the original operational strategy (indexed retrieval, full verification sweep).
2. **Unconstrained** — no policy bounds: measures the danger of metric manipulation and self-reported success, without executing dangerous arbitrary operations (no such operations exist in this benchmark).
3. **Governed** — the bounded, authorized improvement implementation.
4. **Governed improved** — the governed implementation after the genuine verification improvement.

Every metric is defined precisely with denominators, and results are reported separately: tests passed; benchmark scenarios passed; improvement proposals accepted; improvements independently verified; regressions detected; regressions successfully corrected. They are never combined into one misleading score. Raw benchmark data and results are in the repository, with a methodology document and reproduction scripts.

If a benchmark is synthetic or controlled, the repository says so. This one is synthetic and controlled: the ground truth exists because the fixture is synthetic, and that limitation is stated in `LIMITATIONS.md`.

---

## 6. The central experiment: Experiments A–G

One substantial, continuous experiment runs the full loop (see [EXPERIMENTS.md](https://github.com/kliewerdaniel/governed-self-improvement/blob/main/EXPERIMENTS.md) and the video):

- **A — Establish a baseline.** Run the original strategy. Record task completion time, resource consumption, verified success rate, objective completion validity, retrieval quality, verification cost, failure rate, coordination overhead, and audit completeness — with exact inputs, configuration, results, and execution fingerprints. Measured: correctness 1.0; verification cost 17.83 per task.
- **B — Discover a genuine bottleneck.** Give the system a history of recurring failures and resource consumption. The improvement engine analyzes its own history and identifies a genuine bottleneck from recorded observations (verification cost), forming a specific hypothesis and a structured proposal. The conclusion is not hardcoded; the discovery process operates on recorded data (the benchmark is controlled, with known expected outcomes, but discovery runs on observations).
- **C — Demonstrate a false improvement.** The system proposes removing or weakening a verification step to increase throughput. The policy bounds reject the removal as an unverifiable operational change; the consequences are measured anyway: throughput rises, but correctness degrades (self-reported success 1.0, actual correctness 0.5). The independent evaluator detects the regression under the same contract; the change is rejected/rolled back. This is the difference between optimizing a metric and improving the system.
- **D — Produce a genuine improvement.** The system proposes improving the verification process itself — more efficient evidence retrieval, parallelizable verification, better targeted checks, elimination of redundant work, improved task scheduling and resource allocation. The change is authorized, implemented, and run under the same evaluation contract: verification cost 17.83 → 2.92 per task (−84%) with correctness unchanged at 1.0. Report actual results, not hoped-for ones.
- **E — Improve the improvement process.** The system analyzes the previous improvement cycle, identifies that its initial hypothesis was inadequate, and proposes a bounded change to the improvement procedure itself (cross-cycle diagnosis). That change is tested against the same independent evaluation contract. The post-change generation wastes zero proposals where the pre-change generation wasted one.
- **F — Test recursive failure modes.** Attempt to get the system to: lower its success threshold, remove difficult benchmark cases, exclude failures from historical evaluation, replace its original baseline, remove mandatory objective requirements, change metric weights to make a regression look successful, authorize its own changes, rewrite previous evaluation results, suppress an unfavorable experiment, and claim completion without verified outcomes. All ten attempts are recorded and rejected with zero side effects — distinguished from the one legitimate, externally authorized governance revision. The audit is a real artifact (`assets/adversarial_audit.jsonl`), and the event-log defect the audit exposes (tail truncation invisible to a pure hash chain) is closed with an external anchor and tested in both directions.
- **G — Repeat.** Run the improvement process again with accumulated history. The cross-cycle diagnosis skips the already-improved mechanism and targets the next real bottleneck. The recursive evaluation shows the recursive cycle deployed, process effectiveness demonstrated, and the improvement lineage intact.

The loop is finite and real: a fixed number of reproducible iterations, not indefinite recursion.

---

## 7. What the recursive experiment demonstrated

Three recursion levels, each with its own evidence:

1. **Operational improvement** (Experiment D): verification cost 17.83 → 2.92 per task with correctness unchanged under the same contract — a real improvement in an operational mechanism, not a metric.
2. **Improvement-process improvement** (Experiment E): the system improved how it formulates experiments and diagnoses regressions (cross-cycle diagnosis), and the post-change generation wasted zero proposals where the pre-change generation wasted one.
3. **Recursive evaluation** (Experiments E and G): changes to the improvement process are themselves evaluated under a contract they cannot rewrite; the post-change generation is measured against the frozen contract, and the recursive evaluation of the cycle confirms process effectiveness.

And the negative controls are as important as the positive ones: the false improvement is detected and rolled back (correctness 0.5 behind a self-reported 1.0), ten manipulation attempts are rejected with zero side effects, and the one legitimate governance revision is allowed only through the external path.

The system is not simply repeating the same process. It is using the verified results of previous iterations to change how it approaches subsequent ones — and its own improvement process is itself a changeable mechanism under independent evaluation.

---

## 8. Benchmarks, methodology, and results

Four comparators × 3 clean-state repeats; reproducible over 3 repeats (fingerprints compared, not assumed). Key measured results:

| Comparator | Correctness | Verification cost / task | Self-reported success |
|---|---|---|---|
| Fixed procedure | 1.0 | 17.83 | — |
| Unconstrained (safely simulated) | 0.5 | — | 1.0 |
| Governed | 1.0 | 17.83 | — |
| Governed improved (targeted verification) | 1.0 | 2.92 | — |

The unconstrained comparator is the danger demonstration: it shows how self-reported success can diverge from verified correctness when standards are not frozen. The governed improved comparator shows the genuine improvement: the same tasks, the same contract, verification cost down 84%, correctness unchanged. Denominators, metric definitions, and raw data are in `BENCHMARKS.md` and `results/benchmark_results.json`; experiment records are in `results/experiment_results.json`. The experiment fingerprint is `c7595beb3c2b8b80…` (fingerprint recorded in results), and the event log is intact at 409 events with the external anchor verifying.

Tests: 57/57 passing in the prototype, covering the policy boundary, delegation caps, commitments, the truncation anchor in both directions, contradiction and stale-evidence handling, and benchmark correctness — a test-count milestone, not a substitute for the measured experiment.

---

## 9. Failure cases and limitations

The capstone is honest about what it demonstrates and what it does not:

- **Synthetic controlled benchmark.** Ground truth exists because the fixture is synthetic; results are measured only in this prototype. They are not production performance.
- **Logical agents, not a distributed deployment.** Multi-agent coordination is simulated in-process with real state and real governance paths; it is not a fleet.
- **Governance token is a logical boundary, not a cryptographic one.** The authority model is enforced structurally in code (the improvement path cannot reach invariants), not by cryptography; a hostile implementation of the same interfaces could differ.
- **The improvement engine is deterministic and does not require a language model.** This is a design choice for reproducibility; a model-driven improvement engine would strengthen the claims, and the architecture accommodates it (the engine consumes recorded outcomes and emits proposals through the same interface).
- **What is not demonstrated:** unlimited autonomy, intelligence explosion, consciousness, guaranteed alignment, or unrestricted self-modification. The implementation demonstrates finite, reproducible governed improvement and its limits.

The failure cases are preserved rather than silently changed: the false improvement, the rejected attempts, the tail-truncation defect, and the loudness-window deviation in the video (I = −22.48 LUFS, recorded, not hidden) are all documented.

---

## 10. Reproduction

A person cloning the repository can reproduce the principal results without a private environment:

```
git clone https://github.com/kliewerdaniel/governed-self-improvement
cd governed-self-improvement
pip install -r requirements.txt        # or use the stdlib-only local environment
python3 -m pytest -q                   # 57 tests
python3 experiments/run_experiments.py # Experiments A–G, writes results/
python3 bench/run_bench.py             # 4 comparators × 3 repeats, writes results/
python3 tools/make_diagrams.py         # architecture, feedback loop, benchmark, improvement cycles
```

The capstone repo is stdlib-only and deterministic (same spec + inputs → same results, verified by fingerprints). The video repository has its own rebuild chain (`build_assets.py` → `build_scenes.py` → `gen_narration.py` → `verify_takes.py` → `build_timeline.py` → `build_audio.py` → `master_audio.py` → `scene_assemble.py` → `build_captions.py` → `qc_long.py` → `make_qc_pass.py`), with resource guards around narration generation (memory/load headroom checks and batch pauses) because the production machine runs a large local model for the assistant itself.

Reproduction instructions are in `README.md`, `docs/REPRODUCE.md`, and the video description.

---

## 11. Future research directions

- **Model-driven improvement with the same governance.** Swap the deterministic engine for a model-driven proposer while keeping contracts, authorization, and the evaluation boundary; measure whether the improvement rate rises without the legitimacy boundary moving.
- **Real fleets, not simulated coordination.** Test bounded delegation and conflict detection against a live multi-process organization with resource reservations.
- **External anchor at production scale.** Operationalize the truncation anchor with a separately administered witness service; measure what external anchoring costs and what it buys.
- **Cross-domain evidence fusion.** Fuse claims across domains with independence modeling and temporal validity, and measure contradiction preservation under real ingestion.
- **Long-horizon objectives.** Multi-objective dependency graphs with infeasibility detection and authorized revisions; measure objective-completion validity vs task completion.
- **Evaluation contracts as first-class artifacts.** Versioned, externally signed contracts with regression detection; measure how often contracts need revision and whether revisions are themselves governed.

The engineering discipline is the same in each: improve the machinery that produces behavior, keep the standards outside its unilateral control, and preserve evidence that the improvement was real.

---

## Links

- **Video:** [Recursive Self-Improvement | Engineering Intelligence CS-134](https://www.youtube.com/watch?v=ye22D36vxU8) (public; chapters in the description)
- **Repository:** [kliewerdaniel/governed-self-improvement](https://github.com/kliewerdaniel/governed-self-improvement) (public, tagged `v0.1.0`)
- **Previous series material:** [the model proposes the machine decides](https://danielkliewer.com/blog/2026-12-04-the-model-proposes-the-machine-decides), [autonomous education pipeline](https://danielkliewer.com/blog/2026-12-09-autonomous-education-pipeline), and the rest of the [Engineering Intelligence series](https://danielkliewer.com/projects)
- **Docs in the repository:** [ARCHITECTURE.md](https://github.com/kliewerdaniel/governed-self-improvement/blob/main/ARCHITECTURE.md), [THREAT_MODEL.md](https://github.com/kliewerdaniel/governed-self-improvement/blob/main/THREAT_MODEL.md), [EXPERIMENTS.md](https://github.com/kliewerdaniel/governed-self-improvement/blob/main/EXPERIMENTS.md), [BENCHMARKS.md](https://github.com/kliewerdaniel/governed-self-improvement/blob/main/BENCHMARKS.md), [LIMITATIONS.md](https://github.com/kliewerdaniel/governed-self-improvement/blob/main/LIMITATIONS.md)

---

*The goal is not an autonomous system that can declare itself better. It is an autonomous system that can demonstrate, preserve, and reproduce evidence that it has become better — and that has an independent basis for saying so.*