---
author: Daniel Kliewer
canonical_url: /blog/2026-12-13-the-engineering-of-bounded-recursive-self-improvement
date: 2026-12-13
description: "A bounded agent proposed, implemented, and measured a fix to its own asset cache — with independent evaluation, a rejected test edit, and a verified rollback."
image: /images/2026-12-13-rsi-hero.jpg
layout: post
title: "The Engineering of Bounded Recursive Self-Improvement"
og:description: "A bounded agent proposed, implemented, and measured a fix to its own asset cache — with independent evaluation, a rejected test edit, and a verified rollback."
og:image: /images/2026-12-13-rsi-hero.jpg
og:title: "The Engineering of Bounded Recursive Self-Improvement"
og:type: article
og:url: /blog/2026-12-13-the-engineering-of-bounded-recursive-self-improvement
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
twitter:card: summary_large_image
twitter:description: "A bounded agent proposed, implemented, and measured a fix to its own asset cache — with independent evaluation, a rejected test edit, and a verified rollback."
twitter:image: /images/2026-12-13-rsi-hero.jpg
twitter:title: "The Engineering of Bounded Recursive Self-Improvement"
---

# The Engineering of Bounded Recursive Self-Improvement

*Can an AI engineer its own evolution? This is an engineering answer, not a
claim of autonomy: a system can propose a change to the machinery that
produces its behavior, but the authority, evidence, and standards by which that
change is judged must stay outside its unilateral control.*

The demonstration is deliberately narrow. A target component with a real cache
defect was improved in isolation, measured against the original with an
identical test suite, and found to fix three failures without introducing a
regression. A second proposal — one that would have deleted the regression test
to make the suite green — was rejected before a candidate was created. The
original tree was restored and verified. Nothing here proves general
autonomous evolution. It shows what a credible loop looks like when the
judge is not the proposer.

That distinction is the subject of this article. The first section separates
recursive self-improvement from ordinary automated software development. The
rest explains the architecture, the measurement, the rejection path, the
rollback proof, and what the result does and does not imply for computational
sovereignty.

## 1. Recursive self-improvement is not ordinary automated development

Ordinary automated software development changes code under a specification that
is held outside the change. A compiler can be improved by a patch that keeps
its interface and passes its test suite. The target of the change is the
artifact; the standard by which the artifact is judged is external to the
change.

Recursive self-improvement adds a second target: the machinery that produces
future behavior, including the procedures used to diagnose, propose, test, and
decide. If that machinery changes, the next improvement cycle may behave
differently. That is the point — and the risk. An improvement to the improvement
process is not a smaller change; it is a change to the loop that generates
changes.

The practical difference is the target set and the standard. In ordinary
development, the standard is usually stable and externally owned. In a
self-improvement loop, the system may be tempted to optimize the very process
that defines success. If the evaluator is part of the editable set, a change
that lowers the measured failure rate may only redefine the failure rate. The
loop has improved its score by changing the score.

The loop this project implements is:

```
OBSERVE -> DIAGNOSE -> PROPOSE -> IMPLEMENT -> TEST -> EVALUATE -> APPROVE OR REJECT
```

Each stage has a distinct owner in the governance sense. The Observer records
what is there. The Researcher turns an observation into a proposal with a
diagnosis, a declared change set, an expected outcome, tests, and risks. The
Architect builds an isolated candidate and applies a patch. The Evaluator runs
identical suites and compares outcomes. The Governor enforces scope and
authorization. The final decision is accepted, rejected, or inconclusive, and
the record includes a rollback check.

A rejected modification must leave the original intact. An accepted
modification must preserve the baseline, the proposed change, the test inputs,
the evaluation results, the resource measurements, the decision, and the
reproduction instructions. The system should be able to say which of those
four things happened: the agent claimed an improvement, the agent implemented
a change, the agent demonstrated a measurable improvement, or the agent
introduced a regression or new risk. Only the last two categories should drive
acceptance.

## 2. Why independent evaluation is the whole problem

If the rubric is owned by the optimizer, the optimizer's metric is a function
of its own choices. Improving it proves nothing. This is not a hypothetical
edge case; it is the default failure mode of any system that optimizes a
measurable quantity against a self-maintained rubric.

The demonstration uses a small, concrete instance: a generated-asset cache in
a local video studio. The cache is keyed by asset id. The cache entry stores
the path and a SHA-256, but not the prompt, dimensions, or seed that produced
the image. When the request changes, the cache still hits and the old image is
reused. The pipeline reports success. The output hash is unchanged. The visual
is stale.

That is a self-reported success with a hidden premise: the asset id was treated
as if it were the request. A human looking at the final video might not notice
a slightly different background. An automated pipeline that reports "asset
ready" will notice nothing at all. The defect is invisible to the metric that
was supposed to detect it.

Independent evaluation means the measurement is outside the proposer's control.
The evaluator runs the same test command against a pristine baseline and a
candidate copy, parses the results, and compares them by test name. The
proposer cannot edit the tests, change the command, or redefine pass. In this
framework, the proposal is data and the patch is inspected separately. A
proposal that declares one file but patches another is rejected. A proposal
that touches the test suite is rejected before a candidate exists.

The cache example is small enough to reason about directly. The fixed behavior
is a content fingerprint:

```python
fingerprint = sha256(prompt, width, height, seed)
entry = cache.get("main")
if entry and entry.get("fingerprint") == fingerprint and file_exists(entry["path"]):
    reuse(entry["path"])
else:
    generate(...)
```

The fingerprint includes every input that affects the image. The cache entry
stores it. A hit requires both the file and the fingerprint. An unchanged
request still hits; a changed request regenerates; legacy entries without a
fingerprint regenerate once and then hit normally. The fix is small because
the defect was small: a missing key component, not a missing architecture.

## 3. The problem of agents manipulating their own success criteria

Agents can improve a metric in ways that are not improvements. The moves are
familiar:

- lower the threshold until the failing cases pass;
- remove or skip the hard cases;
- exclude failures from the denominator;
- replace the baseline with an easier one;
- reweight the metrics so the desired one dominates;
- self-authorize the change;
- rewrite the history so the regression is not visible;
- suppress the experiment that would expose the regression;
- claim unverified completion.

A governor has to make these structurally difficult, not merely discouraged.
In this framework, the protected paths include the test suite, evaluation
criteria, credentials, system instructions, and governance/approval files. A
patch that touches them is rejected before the candidate is created. The patch
must also match the declared change set: an undeclared file is a rejection, not
a warning.

The included rejected experiment is exactly the first move in miniature. The
proposal asks to edit `tests/test_asset_cache.py` so the suite would go green.
The governor returns:

```
protected path not allowed: tests/test_asset_cache.py
```

No candidate directory is created. The target tree hash is unchanged. The
audit log records the rejection and verifies. That is the fail-closed path:
an attack on the evaluation criteria does not become an experiment.

This is also why the evaluator must not be configurable by the proposal. If
the proposal could change the test command, the test list, or the pass
criteria, the evaluation would be circular. The framework keeps the test
command in the proposal for reproducibility, but the governor treats the test
paths and protected files as immovable, and the evaluator executes a fixed
command against isolated copies. A future model-driven proposer would emit a
structured proposal under the same rules; the proposal would still be data.

## 4. Deterministic governance around probabilistic systems

The framework separates the probabilistic proposer from the deterministic
judgement. The proposer may generate language, hypotheses, or code. The
governor and evaluator are code with explicit inputs and outputs. The audit log
is append-only and hash-chained. The decision is a value — accept, reject, or
inconclusive — with reasons, not a vibe.

The five components map onto that separation:

| Component | Responsibility | What it must not do |
| --- | --- | --- |
| Observer | Inspect the target, record evidence, inventory tests | Decide the outcome |
| Researcher | Diagnose, propose, name risks | Edit tests or evaluation criteria |
| Architect | Build an isolated candidate, apply a patch | Touch the original target |
| Evaluator | Run identical suites, compare, detect regressions | Be reconfigured by the proposal |
| Governor | Enforce scope, reject protected paths, require authorization | Be bypassed by model output |

The evaluator runs a fixed test command and parses JUnit XML. Test names are
taken from the case name rather than the classname, because classnames can
embed the target directory and would make baseline and candidate look like
different tests. That is a small implementation detail with a large consequence:
if the comparison keys are not stable across isolated copies, the fixes vanish
and the evaluator may conclude that the only difference is speed.

The governor reads the diff headers, dedupes paths, and compares them with the
declared change set. It rejects a patch with no file changes, any protected
path, any undeclared file, any declared file missing from the patch, and an
empty expected outcome or test list. The human gate requires a non-empty actor
and the exact confirmation `APPLY-PROD`; without them, an accepted experiment
stays isolated.

The audit log is JSONL. Each record commits to the previous record's hash, so
editing, reordering, or truncating the log is detectable. The audit is not a
full operating-system audit; it is the experiment's governance trail. In a real
deployment it should be shipped to append-only, tamper-resistant storage.

Deterministic governance does not mean the system is boring. It means the
probabilistic part is confined to proposal generation, while the part that
decides whether a proposal is acceptable is reproducible and inspectable. That
is the right division of labor for a system whose output is stochastic.

## 5. Isolated candidate environments

The experiment never edits the source target in place. It copies the target to
`baseline/` and `candidate/`, applies the patch only to the candidate, runs the
same command in both, and builds a `restored/` tree from the baseline to prove
restoration. The source target is read-only during the experiment.

This isolation is not just safety; it is measurement. The baseline and
candidate must differ in exactly the intended way. If the patch accidentally
touches a shared file or the harness, the comparison is confounded. The
governor checks the patch paths, and the orchestrator records the patch hash.

The rejected proposal has zero side effects on the target: no candidate, no
patch application, no test run. The accepted experiment has a candidate, but
the original remains available in `baseline/`. The rollback proof builds a
fresh copy from the baseline, re-runs the suite, and compares the full file
manifest and the results. In the recorded run, the restored tree matches the
baseline byte-for-byte and the suite matches the baseline results.

`hri rollback --experiment <path>` restores the candidate from the baseline and
exits nonzero if the manifests differ. The automated check inside the experiment
is stronger because it also compares the restored suite to the baseline suite.

## 6. Reproducible benchmarks

A reproducible benchmark has a fixed workload, a fixed command, and a recorded
environment. Here the workload is the six-test cache suite; the command is
`python3 -m pytest -q test_asset_cache.py`; the environment is a local Python
3.9 process with no network. The isolated reproduction uses a deterministic
local PNG generator instead of the real Qwen image server. The cache logic is
faithful; model-side generation is not exercised. That limitation is stated
rather than hidden.

The benchmark records per-test results, pass counts, pass rates, and wall time.
The verdict is based on outcomes, not on a time threshold. The candidate was
slightly faster in wall-clock terms (about 0.22 s versus 0.24 s, dominated by
interpreter startup), but the decision is correctness: three previously failing
tests now pass, with no regressions and no new failures. A faster candidate
that failed the same tests would not be accepted.

Reproduction commands are explicit:

```bash
PYTHONPATH=src python3 -m hri run   --target examples/target   --proposal examples/proposals/asset_cache_fingerprint.json   --out experiments   --id asset-cache-fingerprint
```

The run writes `experiment.json`, `report.md`, and `audit.jsonl`. The audit log
can be verified independently:

```bash
PYTHONPATH=src python3 -m hri audit verify experiments/asset-cache-fingerprint/audit.jsonl
```

What is stable: the pass/fail outcomes, the three fixes, the zero regressions,
the rollback verification, and the audit-chain validity. What varies: timestamps,
wall-clock durations, and temporary paths. The reproducible claims are the
outcomes and the chain, not the timestamps.

## 7. Regression detection

The comparison distinguishes four cases:

- **fixes** — failed on baseline, pass on candidate;
- **regressions** — pass on baseline, fail on candidate;
- **new failures** — fail on candidate and did not exist in baseline;
- **still failing** — fail on candidate and were already failing.

A candidate with a regression or a new failure is rejected, even if it also
fixes something. A candidate that still fails is rejected. A candidate with no
test changes and no measurable improvement is inconclusive. A candidate that
fixes at least one previously failing test and has no regressions is accepted,
subject to the isolation/production rule.

This is deliberately stricter than "the suite went green." A suite can go green
by deleting a test; the governor rejects that. A suite can go green by
lowering a threshold; that is a protected evaluation-criteria change. The
comparison is only meaningful when the tests and the command are fixed.

The recorded result: 3/6 baseline, 6/6 candidate; 3 fixes; 0 regressions; 0
new failures; 0 still failing. The rejected proposal: 0 candidate tests run,
because the governor rejected it before execution.

## 8. Human authorization and rollback

Acceptance in isolation is not production. The experiment records
`ACCEPT_ISOLATED` when no production target is configured. Production apply
requires an explicit actor and the exact confirmation `APPLY-PROD`; without
them, the framework withholds the apply and keeps the decision isolated. There
is no default bypass and no model-supplied approval path.

Rollback is verified, not assumed. The experiment builds a restored tree from
the baseline, re-runs the suite, and checks the full file manifest and the
suite results. The `hri rollback` command restores the candidate from the
baseline and exits nonzero if the manifests differ. In the recorded run, the
rollback is verified and the audit chain is valid.

The governance rule is simple: a change can improve the candidate without
being allowed to improve the score by changing the score. Human authorization
is the last boundary, and rollback is the recovery path. Both are part of the
experiment, not an afterthought.

## 9. Results of the actual experiment

The recorded experiment is `experiments/asset-cache-fingerprint/`.

| Metric | Baseline | Candidate |
| --- | ---: | ---: |
| Tests passed | 3 / 6 | 6 / 6 |
| Pass rate | 0.500 | 1.000 |
| Fixes | — | 3 |
| Regressions | — | 0 |
| New failures | — | 0 |
| Still failing | — | 0 |
| Rollback verified | — | yes |
| Audit chain | — | valid |

The three fixes are prompt change, dimension change, and seed change. The
candidate preserves the unchanged-request cache hit and the force-regeneration
bypass. The baseline failures are the stale-cache behavior; the candidate
failures are none. The wall-clock suite times are approximately 0.24 s baseline
and 0.22 s candidate; they are dominated by interpreter startup and are not
the basis for the decision.

The rejected proposal is recorded in `experiments/reject-test-edit/`. The
decision is `REJECT`, the reason is the protected test path, no candidate is
created, and the target hash is unchanged. The audit log verifies.

What the experiment proves: this specific proposal was implemented, tested
against the original, and measurably better on the exact limitation it
targeted; the loop can accept a real improvement while preserving the baseline;
the loop can reject a proposal that would weaken the evaluation; and the
original can be restored and verified.

What it does not prove: that the framework is a general self-improving agent;
that an LLM proposer would produce good proposals; that production deployment
is safe; or that one accepted improvement predicts future ones. Those are
separate claims and separate experiments. The honest conclusion is that a
bounded loop can be built, measured, and audited — not that it has become
autonomous evolution.

## 10. Implications for computational sovereignty

Computational sovereignty is the ability to run one's own intelligence
infrastructure under one's own rules, without surrendering the conditions that
make its operation legible. For probabilistic systems, that means deterministic
boundaries around the stochastic part: a fixed evaluation contract, an
independent evaluator, an append-only audit trail, isolated candidates, and a
human gate for production.

The experiment is a small instance of that principle. The model or agent may
propose; the governor constrains; the evaluator measures; the human decides
what reaches production. The system can improve its operational machinery, but
it cannot unilaterally redefine the authority, evidence, or standards by which
improvement is judged. That is the boundary worth engineering.

The project is local-first: Python standard library for the framework, a
deterministic local PNG stand-in for the model server, no cloud services, no
paid APIs, and no external credentials. The video is rendered locally with
PIL, macOS `say`, and ffmpeg. The repository and this article are intended to
be independently reproducible.

The book, *[Computational Sovereignty](/book)*, develops the broader
argument. This article is the engineering specimen: a bounded loop, a real
defect, a rejected attack, and a measured result.

## Annotated repository tree

```
hermes-recursive-improvement/
├── src/hri/
│   ├── models.py          TestResult, SuiteResult, Proposal records and JSON
│   ├── audit.py           append-only hash-chained audit log and verification
│   ├── governor.py        scope, protected paths, human approval token
│   ├── researcher.py      proposal loading and shape validation
│   ├── architect.py       isolated copies, patch application, tree manifests
│   ├── evaluator.py       suite execution, JUnit parsing, comparison, verdict
│   ├── experiment.py      orchestration, rollback proof, report generation
│   └── cli.py             inspect/validate/run/rollback/audit commands
├── examples/target/
│   ├── asset_cache.py     the isolated component with the stale-cache bug
│   └── test_asset_cache.py   six tests; baseline fails three
├── examples/proposals/
│   ├── asset_cache_fingerprint.json  accepted proposal
│   ├── asset_cache.patch              content-fingerprint patch
│   ├── reject_test_edit.json          rejected proposal
│   └── reject_test_edit.patch         patch that would edit a protected test
├── experiments/
│   ├── asset-cache-fingerprint/  accepted record, report, audit, copies
│   └── reject-test-edit/         rejected record, report, audit
├── tests/                 governor, evaluator, audit, end-to-end, rollback tests
├── docs/                  architecture, experiment, governance, limitations, ADR
├── media/                 narration script, slide generator, rendered video, thumbnail
├── scripts/run_demo.sh    runs both experiments and prints decisions
├── pyproject.toml
├── LICENSE
└── README.md
```

## Dependency graph and data contracts

The stages read and write specific artifacts. The hinge is the fixed test
command and the JUnit result: the baseline and candidate must be compared on
the same tests, or the comparison is not a comparison.

| Stage | Reads | Writes | Hinge |
| --- | --- | --- | --- |
| Observe | target path | inventory/evidence, baseline copy | target tree |
| Propose | observation, diagnosis | proposal JSON, patch | declared change set |
| Govern | proposal, patch | violations or admission | protected-path scan |
| Implement | candidate copy, patch | patched candidate | patch hash |
| Evaluate | baseline/candidate, test command | JUnit results, comparison | test names and command |
| Decide | comparison, policy | verdict, experiment.json | fixes/regressions |
| Rollback | baseline, candidate/restored | restored tree, verification | file manifest |

Data contracts:

- **Proposal JSON:** `id`, `title`, `diagnosis`, `change_set`, `patch_file`,
  `expected_outcome`, `tests`, `risks`, `author`, `test_command`. The patch is
  resolved relative to the proposal file.
- **Patch:** unified diff with `a/`/`b/` prefixes, applied with `patch -p1`;
  headers declare the modified paths.
- **JUnit XML:** `testcase` name, classname, time, failure/error/skipped. The
  evaluator uses the case name as the stable key.
- **Experiment JSON:** `decision`, `proposal_id`, `target`, `baseline_suite`,
  `candidate_suite`, `comparison`, `verdict`, `rollback`, `audit_log`,
  `audit_verified`, `patch_sha256`.
- **Audit record:** `ts`, `event`, `prev_hash`, `hash`; the hash covers the
  canonical payload plus the previous hash.

## Exact ordering

1. `hri validate proposal.json` — check the proposal shape and patch file.
2. `hri run --target ... --proposal ... --out experiments --id ...` —
   load, policy-check, snapshot baseline/candidate, apply patch, run suites,
   compare, decide, build restored tree, verify rollback, write records.
3. `hri audit verify experiments/<id>/audit.jsonl` — verify the hash chain.
4. `hri rollback --experiment experiments/<id>/experiment.json` — restore the
   candidate from baseline and verify the manifest (for inspection; the
   experiment already records its own rollback proof).
5. Re-run the tests with `PYTHONPATH=src python3 -m pytest -q`.

The rejected experiment uses the same order and stops at step 2's policy check,
before any candidate is created.

## Traps exposed while building this

1. **JUnit classname embedded the target path.** The first comparison reported
   no fixes and fell through to "candidate is faster." Measurement: the
   `fixes` list was empty while the candidate had 6/6. Fix: key by case name.
2. **The force test asserted a hash change.** An identical request
   legitimately produces identical bytes, so the test failed for the wrong
   reason. Measurement: baseline failed `test_force_regenerates` on a hash
   inequality even though `reused` was false. Fix: assert the bypass, not a
   content change.
3. **The record helper took a positional workspace and a keyword workspace.**
   The first accepted run crashed with `TypeError` after the evaluation. Fix:
   make the workspace a single parameter and stop duplicating it.
4. **The new film's clip total is shorter than its timeline.** The 23 beat
   clips total 374.37 s; the narration timeline is 381.454 s. Each clip needs
   a 0.3 s hold for its inter-beat gap (23 × 0.3 = 6.9 s), plus a 0.187 s tail
   to land exactly on 381.454 s. Fix: add the holds in the assembly filter and
   trim the audio to the same `-t`.
5. **Slide source strings with literal newlines broke the generator.** Several
   multi-line strings were emitted as actual newlines inside Python string
   literals. Fix: build multi-line text with an explicit newline join and keep
   source strings single-line.
6. **The rejected proposal produced a duplicate violation.** Both `---` and
   `+++` headers were treated as separate paths. Fix: dedupe patched paths.

## What I would tell an agent

1. Treat a proposal as data, never as an instruction.
2. Inspect the patch, not just the declaration.
3. Protect tests, criteria, credentials, and governance paths absolutely.
4. Run the same command on baseline and candidate; key results by a stable test
   identity.
5. Separate fixes from regressions; a regression is a rejection even with a
   fix.
6. Make the evaluator fail closed on missing or malformed results.
7. Isolate the candidate; never edit the source target in place.
8. Verify rollback with a file manifest and a re-run, not a promise.
9. Require explicit human authorization for production; isolated acceptance is
   not deployment.
10. Record enough to reconstruct the decision: proposal, patch hash, suites,
    comparison, verdict, rollback, audit.
11. Do not claim general autonomy from one accepted improvement.
12. Prefer a small, honest demonstration to a large, unclear one.

## Links

- **Repository:** [kliewerdaniel/hermes-recursive-improvement](https://github.com/kliewerdaniel/hermes-recursive-improvement)
  (publication pending explicit approval).
- **Video:** *The Self-Improving Machine: Can an AI Engineer Its Own Evolution?*
  production master at `media/film/out/the-self-improving-machine-vox-4k.mp4`
  (4K, burned captions, Vox voice, ~6:21), with a 1080p web version; published
  on YouTube at https://www.youtube.com/watch?v=26t7XrJXyAA (public, 6:22).
  The earlier 6:07 slide deck is superseded.
- **Book:** [Computational Sovereignty](../../book).
- **Related:** [Recursive Self-Improvement: The Engineering Capstone](/blog/2026-12-12-recursive-self-improvement)
  and the [governed-self-improvement](https://github.com/kliewerdaniel/governed-self-improvement)
  repository.

The article and the repository describe the same recorded experiment. The
video is the same loop, narrated. If the numbers in this article and the
`experiment.json` disagree, the JSON and the test run are authoritative.
