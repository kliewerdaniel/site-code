---
author: Daniel Kliewer
canonical_url: /blog/2026-12-26-divergent-reality-what-phase7-validation-proves-and-doesnt
date: 2026-12-26
description: "Four domains, one framework, and a validation suite built to break the metric. What the Phase 7 checks found, and what they cannot prove."
image: /images/hero/hero-research.jpg
layout: post
title: "Divergent Reality: What Phase 7 Validation Proves and Doesn't"
og:description: "Four domains, one framework, and a validation suite built to break the metric. What the Phase 7 checks found, and what they cannot prove."
og:image: /images/hero/hero-research.jpg
og:title: "Divergent Reality: What Phase 7 Validation Proves and Doesn't"
og:type: article
og:url: /blog/2026-12-26-divergent-reality-what-phase7-validation-proves-and-doesnt
tags:
  - evaluation
  - reproducibility
  - verification
  - epistemics
  - falsifiability
  - provenance
  - determinism
  - testing
  - ai-agents
  - agent-architecture
  - local-first
twitter:card: summary_large_image
twitter:description: "Four domains, one framework, and a validation suite built to break the metric. What the Phase 7 checks found, and what they cannot prove."
twitter:image: /images/hero/hero-research.jpg
twitter:title: "Divergent Reality: What Phase 7 Validation Proves and Doesn't"
---

# Divergent Reality: What Phase 7 Validation Proves and Doesn't

*A framework that claims to describe divergence across chemistry, agents, and spin is easy to believe and hard to validate. The project does not try to win the argument with one number. It builds a suite that tries to break the metric first.*

This is the Phase 7 blog draft for Divergent Reality: the public explanation of Phases 1–5, written after the independent audit. Phases 1–5 built the framework, three instantiations (chemistry, agent environments, spin), and a validation harness. The audit found two stale reproduction commands and two unasserted invariants and fixed them; the suite now passes 63 tests, and the four experiment scripts regenerate their artifacts in a clean copy with zero differing locations.

Everything here is simulation or model computation, not measurement. The chemical benchmark represents reported selectivities; the agent policy is a deterministic scripted policy, not an LLM or a learned policy; the quantum calculations are exact computations on a model, not laboratory results. The useful claim is narrower and more useful: the framework is falsifiable, the divergence metric is scale-relative, and the validation suite is designed to expose the difference between a real comparison and a metric that looks like one.

## 1. The trap: a common framework is not a common ruler

The project starts with a simple object. A process is a tuple `(S, F, U, E, O)`: a state space, an update map or kernel, inputs/controls, an environment/nuisance, and an observation map. A trajectory is a time-ordered sequence of states. Two trajectories share the initial state and structure but differ in realized randomness, input variant, environment variant, or observation.

"Divergence" is then not a property of the process alone. It is a property of a pair under a chosen metric and tolerance. For states `a` and `b` and keys `K`, the per-step normalized squared distance is:

```
d_t = sqrt( mean_k [ (a_k(t) - b_k(t)) / scale_k ]^2 )
```

The summary is `(mean d_t, max d_t, first t with d_t > tol, fraction above tol)`. The scale is estimated from a reference ensemble, not from the pair being judged. If you estimate the scale from the pair, an identical pair can collapse the distance to zero for the wrong reason, and a pair with a small raw difference can look large or small depending on its own spread. The tolerance is an experimental choice, recorded with the result: a floating-point roundoff of 1e-16 is not divergence; a systematic 2% shift may be, depending on what the state feeds.

This is the first trap. A "common framework" can mean a shared representation or a shared scalar. The project uses the former: chemistry, agent trajectories, and spin are encoded as state-transition/process objects, and the same divergence machinery can be pointed at each. It refuses the latter: there is no universal divergence scalar that puts chemistry, agents, and spins on one scale. Cross-domain comparison is comparison of methods and findings, not raw distances. That is H2 in the framework, and the validation suite is designed to keep it honest.

The second trap is the single score. A weighted composite can hide a trade-off: a system can improve one metric and regress a protected one, and the composite can still look better. The project reports named metrics with `primary`, `protected`, and `lower-is-better` flags, and it reports the curve, not just the endpoint. The validation suite tests that choice directly: dropping a key, changing the scale, and logging less should change the measured divergence in ways the suite can detect.

## 2. Three instantiations, one method

### Chemistry: a negative result encoded structurally

The Phase 3A benchmark reconstructs the published chemistry of precursor 3 under two conditions. The underlying source is Kim, Ternstrom, Vance, Hinkle, and Pike, J. Phys. Org. Chem. 2027, 40(2), e70136 (DOI 10.1002/poc.70136). Condition A is the TfOH hemicyclization that leads to 5; condition B is the BF3·OEt2 plus aldehyde aza-Prins channel that leads to 4. The model encodes the reported branch fractions and, critically, the negative experiment: under condition B, 5 has no path to 4; it only decomposes. That absence is a structural property of the network, not a fitted parameter.

The executed benchmark runs 60 replicates per condition. Condition A gives a mean f5 of 0.59625 (SD 0.01472); condition B gives a mean f4 of 0.70765 (SD 0.01257). The negative experiment runs 200 times under condition B: max f4 = 0.0, mass conserved, final 5 mean 0.0, final D mean 200.0. Reruns are byte-identical; identical-seed distance is 0.0.

The formula and mass checks are deliberately narrow. The precursor is C17H17NO3S (RDKit), MW 315.394. The adduct formula C24H20BrNO3S matches the net equation arithmetic, with MW 482.4034 from the net equation. Products 4 and 5 are formula-level only: their connectivity is a figure in the source, not reconstructed here. The paper's 44–77% range mixes isolated and NMR yields and entry-specific conditions; the model uses a single branch fraction for clarity. Side products (5, p-chlorophenol, unreacted aldehyde) are collapsed into D. These are caveats, not footnotes.

The attribution is a designed-factor ANOVA, not a natural experiment. Condition effect on f4: eta² = 0.99938, p = 4.39e-191, n = 120. That near-1 value is expected because the rates were calibrated to the reported branch fractions; it is not evidence of a real-world effect. The replicate split effect on f4 under B: eta² = 0.03756, p = 0.1379, n = 60; that is a variance check, not an independent manipulation.

What the chemistry instantiation shows: the network can encode a negative result structurally, and the benchmark can check atom balance, the net equation, and the absence of a channel. What it does not show: prediction of yields. The rates are set to reported branch fractions; this is a representation check, not a calibrated model.

### Agents: environment dominates, seed is not nothing

The Phase 3B factorial runs 144 scripted trajectories: 3 objectives (minimize_steps, maximize_accuracy, over_sample) × 3 toolsets (full, noisy, budget_limited) × 2 environments (low_noise, high_noise) × 8 seeds. The policy is deterministic and scripted, theta = 4.0, budget = 12, keys are `estimate` and `n_probes`. It is not a learned policy and not a language-model agent. The run loop commits when the probe target is met or the budget is spent.

The clean comparison is the pure factor pair: same everything except the factor, one ensemble scale across all 144 runs. The pure environment pairs (8 pairs) have mean distance 0.45815 and a mean of per-pair maxima of 0.61138. The pure objective pairs (24) have mean 0.04755 and a mean of per-pair maxima of 0.23854. The pure tools pairs (24) have mean 0.12217 and a mean of per-pair maxima of 0.16303. The seed floor (28 pairs, same spec different seed) has mean 0.13830 and a mean of per-pair maxima of 0.18455. The environment is the largest pure effect; the objective is the smallest; the seed floor is larger than the objective and tools pure effects, which is why a seed-only difference is not a silent zero.

The all-pairs view is broader and includes seed and other-factor differences. Different environments: 120 pairs, mean 0.52545, median 0.43076, worst pair mean 1.84432, worst pair max 2.46115; 95.83% of pairs exceed tolerance; mean time above tolerance 87.26%; mean first exceedance 0.17927. Different objectives: 276 pairs, mean 0.11957, worst pair mean 0.32093, worst pair max 0.48035. Different tools: 276 pairs, mean 0.23307, worst pair mean 0.92216, worst pair max 1.23057. The seed floor has 28 pairs, mean 0.13830, worst pair mean 0.30739, worst pair max 0.41019. The gap between the pure and all-pairs values is the seed/other-factor contribution; the pure pairs are the clean attribution, the all-pairs values are the practical spread.

The marginal one-way ANOVA over the same 144 runs reports eta² for final absolute error: environment 0.21077, objective 0.10802, tools 0.09670, seed 0.09816 (p = 0.046). For n_probes, objective eta² is 0.800 and tools 0.06667; environment and seed are 0.0. The ANOVA is marginal per factor, not a joint decomposition, and it excludes interactions. A full factorial would need a multi-factor model. The seed eta² is small but nonzero, and the seed floor is not zero; the environment stratum is where seed matters most: inside the environment shift, the seed pure distance rises to mean 0.48404 and max 0.64592. Seed matters mostly when the environment shifts the trajectory.

The 3B run loop had a real defect that weakened the first result: it bounded the loop by elapsed steps instead of the remaining budget. Late runs ended on a probe with no commit and no terminal estimate; `maximize_accuracy` produced commit-free traces and truncated estimate curves. That silently weakened every distance. The fix commits when the probe target is met or the budget is spent. A 2,736-run sweep (3×3×2×budgets 2–39×4 seeds) now yields 0 commit-free runs, exactly one commit each, and commit estimate == final state estimate. 91 leaf values in the old JSON changed as a direct consequence; `results/phase3b_agent_env.json` is the current, superseding file. Regression tests live in `tests/test_agent_env.py`. This is the root-cause lesson: the loop condition was wrong, not the threshold.

Reproducibility is separate and strict: same spec and seed, two independent invocations, identical states/times/trace, mean distance 0.0; byte-identical rebuild. That is not the same as divergence; it is the control that tells you when a distance is a bug or an unseeded source.

### Spin: exact model computations, not laboratory claims

The Phase 3C calculations are exact computations on a model. For CHSH with |Φ+⟩ and optimal angles a = [0°, 90°], b = [45°, −45°], S = 2√2 = 2.82842712474619; the LHV bound is 2, and the Tsirelson bound is 2.8284271247461903. A 15° sweep over 28,561 configurations reaches no more than 2.828427, with 4,246 configurations above the LHV bound of 2. That is a check of the model's bound, not an experimental test.

The visibility sweep uses a Werner-like mixture rho(v) = v|Φ+⟩⟨Φ+| + (1−v)I/4. S(v) = v·2√2 with a maximum residual from linear scaling of 1.33e-15; S = 2 at v = 0.7071067811865475; 6 of 21 visibilities are above 2; at v = 0, S = 0; at v = 1, S = 2.82842712474619. The decoherence model applies a depolarizing channel to one half: rho(p) = (1−p)|Φ+⟩⟨Φ+| + pI/4, which is Werner(1−p). S matches (1−p)·2√2 with residual 1.33e-15; the state matches Werner(1−p) with residual 5.55e-17. S = 2 at p = 0.29289321881345254; concurrence C = 0 at p = 0.6666666666666666. The state is entangled but no longer Bell-violating on [0.29289321881345237, 0.6666666666666665], with C(p*) = 0.5606601717798212 at p* where S is just below the LHV bound.

The two-slit model is a Fraunhofer N-slit amplitude, sinc envelope times array factor, on a 4001-point grid. Center intensity is exactly 4.0 for two equal slits. At d = 5λ, widening the slit from λ to 2λ reduces the fringes within the single-slit envelope from 10.0 to 5.0. The array factor is periodic in sin θ with period λ/d; the earlier test that asserted periodicity in θ was wrong. The visibility-contrast control is ~1 for these ideal grids, but it is dominated by grid points on array-factor zeros and is not used for the envelope claim.

No-signalling is checked directly: the Bell and Werner marginals are [0.5, 0.5, 0.5, 0.5], with max spread 0.0; at p = 0.5, the max spread is also 0.0. A constant marginal across the distant setting is the no-signalling condition; this is a property of the state and measurement operators, computed here, not a physical implementation.

The 3C defects were root-caused, not patched. `chsh_optimal_angles` had the B angles reversed, giving S ≈ 0 instead of 2√2. `correlation`/`chsh_s_state` built a 9×9 matrix by kron-ing raw 3-vectors; the fix routes through `spin_operator`. `concurrence` was clipped before the zero crossing, so the first run reported C = 0 at p = 0.6800 instead of 0.666667; splitting `concurrence` (max(0,·)) from `_concurrence_raw` fixed the crossing. The 3C additions brought the suite to 46 tests at that stage; the full suite is now 63.

What the spin instantiation shows: the model reproduces the mathematical structure of CHSH, Werner mixtures, decoherence, and two-slit interference. What it does not show: any measured Bell violation, any parallel world, or any laboratory result. The JSON has `claims_about_reality: []`, `measured_values: []`, and `literature_values_used: []`; the interpretation says the calculations show what the model predicts, not what any experiment found.

## 3. Phase 4: the validation suite

The validation harness is the main new artifact. It does not ask "is the model true?" It asks a set of narrower questions:

- Does the harness fail when it should? (negative controls)
- Does the metric change when the thing that should change it changes?
- Are the comparisons scale-consistent, or does the normalization create the effect?
- Are the confounds named, and does the design balance them?
- Do the artifacts regenerate, and does the JSON match the serialized object?

The pipeline is a sequence of stages, each with a clear input and output:

1. **Fixed design and scale.** 144 runs, 18 full cells, 8 seeds per level, theta 4.0, budget 12, tolerance 0.05, keys `estimate` and `n_probes`, one ensemble scale across all pairs.
2. **Sanity baselines.** Identical rerun must be exactly 0.0; seed floor is the stochastic baseline; pure factor pairs are the clean comparisons; a cheap scalar baseline (final absolute error) is compared against the trajectory metric.
3. **Metric baselines.** Metric omission (drop `n_probes`) and scale conventions (fixed ensemble, per-pair, unnormalized) show how much of the "result" is the metric definition.
4. **Ablations.** Remove a design component; inject the environment shift; vary logging completeness; run a long-trajectory arm (8/10/12/14 states) to resolve the log-drop levels that short runs blur.
5. **Uncertainty.** Bootstrap over seeds (2,000 draws, seed 20261226) for the environment and objective contrasts and the marginal eta² values.
6. **Confounds.** Balance checks (8 per full cell), the intervention/commit-time confound, the logging-size ratio and orthogonality, and the residual confound (scripted policy, only seeded probe noise).
7. **Negative controls.** Five checks: identical runs do not diverge; state-only is not divergence; log_drop zero is identity; log_drop actually drops; chemical no 5→4 under B. All 5 pass.
8. **Honesty block.** No reality claims, no measured values, no literature values; six explicit "what this does not show" items.
9. **Artifact regeneration.** The JSON, CSV, and SVG are written from the same in-memory object; a JSON-stability test runs all four experiment scripts in-process and asserts each artifact is exactly the object it serialized, with no non-string keys.

The data contract is the JSON. `design` carries n_runs, seeds, theta, budget, tolerance, keys, and the scale source. `sanity_baselines` carries the identical-rerun zero, the seed floor, the pure factor pairs, and the scalar baseline. `metric_baselines` carries metric omission and the three scale conventions. `ablations` carries the design-component eta² values, the intervention per-objective results, the logging-completeness sweep, and the long-trajectory arm. `uncertainty` carries the bootstrap eta² and contrast intervals. `confounds` carries balance, intervention, logging, and residual notes. `failed_experiments` carries the five checks and their pass flags. `honesty` carries the empty claim arrays and the six caveats. `artifacts` names the JSON, CSV, and SVG. The fields that later stages key on are `n_runs`/`n_pairs`, `eta_squared`, `ci95_low`/`ci95_high`, and `passes`; the ordering matters because the ablation must exist before the uncertainty, the uncertainty before the confound interpretation, and the negative controls before the honesty block.

| Stage | Reads | Writes | Hinge |
| --- | --- | --- | --- |
| Experiments | framework + synthetic inputs | per-domain JSON | fixed metric definitions |
| Phase 4 | Phase 3B factorial + chemical negative check | validation JSON/CSV/SVG | 144-run/18-cell/8-seed balance |
| JSON-stability | serialized artifacts | in-memory comparison | exact object equality |
| pytest | tests + artifacts | pass/fail | no non-string keys; exact equality |

The results are a set of conditionals, not a single score:

- **Environment dominates.** Pure environment pairs: mean 0.45815, mean of per-pair maxima 0.61138 (8 pairs). Marginal eta² 0.21077; bootstrap eta² 0.21656; environment contrast 0.76404 with 95% CI [0.51909, 1.03118]. The all-pairs environment mean is 0.52545, the worst pair mean is 1.84432, and 95.83% of pairs exceed tolerance. This is the largest effect in the design.
- **Objective is smallest, but not zero.** Pure objective pairs: mean 0.04755, mean of per-pair maxima 0.23854 (24 pairs). Marginal eta² 0.10802; bootstrap 0.11721; objective contrast −0.52522 with 95% CI [−0.93094, −0.06719]. The all-pairs objective mean is 0.11957, the worst pair mean is 0.32093, and the worst pair max is 0.48035. The objective effect is real in this design but much smaller than environment. On n_probes, objective eta² is 0.800, so the objective mainly changes how many probes are used, not the final error alone.
- **Tools is intermediate.** Pure tools pairs: mean 0.12217, mean of per-pair maxima 0.16303 (24 pairs). Marginal eta² 0.09670; bootstrap 0.09856. All-pairs tools mean 0.23307, worst pair mean 0.92216, worst pair max 1.23057. The seed floor (0.13830 mean) is larger than the pure tools and objective effects; that is a warning about comparing small factors without the seed control.
- **Seed is a floor, not a nuisance.** Seed pure pairs: mean 0.13830, mean of per-pair maxima 0.18455 (28 pairs). Marginal eta² 0.09816 (p = 0.046). The worst seed pair has mean 0.30739 and max 0.41019. Inside the environment stratum, the seed distance rises to mean 0.48404 and mean of per-pair maxima 0.64592. The seed matters mostly when the environment shifts the trajectory; a seed-only difference in a stable environment is smaller but not zero.
- **The metric definition matters.** Dropping `n_probes` changes the reference distance from 0.22010 to 0.22963. The scale convention changes the environment mean from 0.45815 (fixed ensemble) to 0.62214 (per-pair) to 0.44303 (unnormalized); the objective mean from 0.06201 to 0.12011 to 0.17981. The tools mean is 0.0 under all three conventions because the pure tools pairs are identical in this design. The choice of normalization is a modeling decision; the suite reports all three rather than pretending one is canonical.
- **Logging is not monotonic.** The log-drop sweep: 0.0 mean 0.17339, max 0.80071; 0.25/0.5/0.75 all mean 0.14313, max 0.53425; 1.0 mean 0.19037, max 0.53425. State-only pairs have the same distances as complete-log pairs (e.g., 0.054647637680109135), but provenance is lost. Dropping interior states can reduce mean distance (fewer states to distinguish) and heavy drops can inflate it (only endpoints survive). The 3-state trajectories have collisions across the low drop levels (including 0.25/0.5 and 0.25/0.75), so the drop levels are not fully distinct; the long-trajectory arm (192 runs, lengths 8/10/12/14, 32 pairs per length) resolves all five levels, with min length 8 and no adjacent equal means. The 144-run grid has no matched long pairs (only mixed 3/7), so the long arm is the matched-length control.
- **The intervention is only clean for late committers.** The shift is injected at step 4 with delta 3. `minimize_steps` commits at step 2, so it is never affected: final distance 0.0. `maximize_accuracy` commits at step 6: final distance 1.11316, first exceedance 4.13534, mean 0.24445, fraction above tolerance 0.3125. `over_sample` commits at step 12: final distance 1.88134, first exceedance 4.27068, mean 0.87078, fraction 0.645. A fixed intervention step is confounded with commit time; the suite records which objectives are observable rather than pretending the manipulation is universal.
- **Negative controls pass 5/5.** Identical runs do not diverge (0.0); state-only is not divergence (provenance lost); log_drop zero is identity; log_drop actually drops (min 7 → max 5 in 8 runs); chemical no 5→4 under B (A_has_3_to_4 false, B_has_3_to_4 true, B_has_5_to_4 false). A failure here would mean the harness or encoding is wrong, not that the model is interesting.
- **The honesty block is empty of claims.** `claims_about_reality`, `measured_values`, and `literature_values_used` are empty arrays. The six "what this does not show" items are: this is a simulation of a scripted policy with a seeded RNG, not a learned or language-model agent and not a measurement; the 144-run factorial says nothing about agents in general; the distance is dimensionless and scale-relative; bootstrap intervals quantify seed-to-seed variability of this scripted policy, not epistemic uncertainty about a real system; the intervention is a designed manipulation of the hidden target, not an observed external shock; and the chemical-network check is a graph property of the encoded representation, not a re-derivation of the paper's chemistry.

What the suite establishes: the metric is doing work under the right comparisons, the environment is the dominant factor in this design, the objective and tools effects are smaller but nonzero, the seed floor is real, the logging view is not monotonic, the intervention is confounded with commit time, and the negative controls pass. What it does not establish: a universal scalar, a general claim about agents, a calibrated chemical prediction, or a quantum experiment. The validation is a set of constraints, not a proof.

## 4. Traps exposed while building

1. **The 3B loop bounded elapsed time instead of remaining budget.** Late runs ended on a probe with no commit and no terminal estimate; `maximize_accuracy` produced commit-free traces and truncated estimate curves, weakening every distance. The pre-fix sweep had 146/146 configurations commit-free. The fix commits when the probe target is met or the budget is spent; a 2,736-run sweep now has 0 commit-free runs, exactly one commit each, and commit estimate == final state estimate. 91 leaf values changed; the current JSON supersedes the old one. The trap is in the loop condition, not the threshold.
2. **`concurrence` was clipped before the zero crossing.** The first run reported C = 0 at p = 0.6800 instead of 0.666667. The fix splits `concurrence` (max(0,·)) from `_concurrence_raw` and locates the crossing on the unclipped function. The measurement is the analytic crossing versus the numeric crossing.
3. **`chsh_optimal_angles` had the B angles reversed.** The first CHSH result was S ≈ 0 instead of 2√2. The fix is the angle order; the measurement is the optimal S versus the Tsirelson bound.
4. **`correlation`/`chsh_s_state` built a 9×9 matrix by kron-ing raw 3-vectors.** The fix routes through `spin_operator`; the measurement is the CHSH sweep maximum and the decoherence residuals, both now at machine precision.
5. **The log-drop design has a resolution limit.** The 144-run grid has 16 pairs with both lengths below 6, 8 mixed pairs, and 0 matched pairs with both lengths at least 6. The 3-state trajectories collide at 0.25/0.5/0.75. The long-trajectory arm (192 runs, lengths 8/10/12/14, 32 pairs per length) resolves all five levels, with min length 8 and no adjacent equal means. The trap is a design resolution limit, not a metric artifact; the long arm is the matched-length control.
6. **The audit found two stale reproduction commands and two unasserted Phase 4 invariants.** The invariants were 144-run/18-cell/8-seed balance and the honesty block. The clean-copy regeneration had 0 differing locations and the suite passed; the fixes updated the commands and added the invariants. The lesson is that "the suite passed" is not the same as "the suite asserts what the post claims."
7. **The 3B JSON was superseded by the loop fix.** 91 leaf values changed as a direct consequence. The trap is comparing old and new artifacts as if both were valid; the rule is to keep the current artifact and record the supersession.
8. **State-only logging can look identical while losing information.** The state-only pairs have the same distances as complete-log pairs (e.g., 0.054647637680109135), but provenance is lost. A metric that looks unchanged can be less informative; the suite records the provenance loss separately rather than treating it as a divergence result.

## 5. The audit and the reproduction chain

An independent audit on a clean copy regenerated all four artifacts with 0 differing locations; the CSV and SVG were byte-identical, and the suite passed. The audit's remaining findings were two stale reproduction commands and two unasserted Phase 4 invariants (144-run/18-cell/8-seed balance and the honesty block). Both were fixed; the suite was re-run; the doc paths now match the files. The suite is 63 tests: 23 quantum, 13 Phase 4 validation, 10 core, 8 agent environment, 5 Phase 3A, and 4 JSON-stability tests. It exits 0 with no lastfailed.

The reproduction order is:

1. `.venv/bin/python -m pytest -q` — the full suite, including the JSON-stability test that runs all four experiment scripts in-process.
2. `.venv/bin/python experiments/phase3a_chemical.py`
3. `.venv/bin/python experiments/phase3b_agent_env.py`
4. `.venv/bin/python experiments/quantum/phase3c_quantum.py`
5. `.venv/bin/python experiments/phase4_validation.py` — writes `results/phase4_validation.json`, `phase4_condition_means.csv`, and `phase4_divergence_bars.svg`.
6. Re-run `pytest -q` to confirm the artifacts and the JSON-stability test.

The annotated tree is short:

```
divergent-reality/
  src/divergent_reality/   state/trajectory primitives, metrics, agent_env, quantum, chemical
  experiments/             3A chemical, 3B agent factorial, 3C quantum, 4 validation
  tests/                   unit, integration, artifact-stability (63)
  results/                 JSON/CSV/SVG artifacts from the executed experiments
  docs/mathematical-framework.md   model, metrics, attribution limits, hypotheses
  notes/phase1a.md         Phase 1A reconstruction of the primary source
  TRACKER.md               resume point, evidence, failed approaches, next actions
```

The dependency graph is the ordering above: the experiments write the per-domain JSONs; Phase 4 reads the Phase 3B factorial (and re-asserts the chemical negative check) and writes the validation JSON/CSV/SVG; the JSON-stability test reads the serialized artifacts and compares them to in-memory objects; pytest reads the tests and the artifacts. The hinge is the fixed suite and the named metric comparison: baseline and candidate must be measured on the same tasks with the same metric definitions, or the distance is not comparable.

If the prose and the JSON disagree, the JSON, the per-experiment JSONs, and the test run are authoritative. That is not a dodge; it is the rule that keeps a blog from becoming a source of truth in place of an artifact.

## 6. What I would tell a validation engineer

1. Test the harness before the model. An identical rerun must be zero; if it is not, you have a nondeterminism or unseeded-source bug, not a scientific finding.
2. Use a fixed reference scale when comparing conditions. A pair's own scale can hide or invent divergence; the suite reports fixed ensemble, per-pair, and unnormalized values so the choice is visible.
3. Report the curve, not one number: mean, max, first exceedance, and fraction above tolerance. The endpoint can be stable while the timing is not.
4. Treat tolerance as an experimental choice, not a property of nature. Record it with the result.
5. Separate reproducibility from divergence. Identical seeds and inputs must reproduce to 1e-9; any larger residual is a bug or an unseeded source.
6. Report marginal eta² with the design and the confounds. Do not call it a population effect size, a causal decomposition, or a joint variance explanation.
7. Run a negative control for every claim. Identical states, absent channels, log_drop zero identity, and log_drop actually dropping are the tests that catch a broken metric.
8. Bootstrap over seeds, but label the interval as seed-to-seed variability of this policy, not epistemic uncertainty about a real system.
9. Confound logging with behavior only if you must; otherwise vary it independently and report the orthogonality. If you do confound, report the size of the confound.
10. Confound the intervention step with commit time. Report which objectives are observable before you claim a manipulation effect.
11. Record negative results and failed attempts. A failed experiment is evidence about the harness, not the model.
12. Do not claim reality claims from a simulation. The honesty block is part of the artifact, not boilerplate.
13. Make the audit independent and regenerate artifacts in a clean copy. Byte-identical outputs are a reproducibility check, not proof of validity.
14. Keep the negative controls in CI. They are the tests that catch a broken metric, and they are the first thing to run when a result looks too good.

## 7. What this does not prove

- No universal divergence scalar. Cross-domain comparison is methods and findings, not raw distances.
- No claim about real agents. The policy is scripted and deterministic; the factorial is one theta, one budget, eight seeds; marginal eta² excludes interactions.
- No calibrated chemical prediction. Rates are set to reported branch fractions; 4 and 5 are formula-level only; connectivity is not reconstructed; side products are collapsed.
- No quantum experiment. The calculations are exact model computations; no Bell violation is claimed as observed; no parallel world is claimed; the two-slit pattern is a scalar model, not a detector record.
- No causal identification. The factorial is a design over a scripted policy; the intervention is an experimenter-injected perturbation; logging is a view of the same run.
- No production deployment or general certification. The suite is a validation harness, not a guarantee that the framework works outside these conditions.
- The 63 tests pass, but a passing suite is not proof of validity. It is evidence that the implementation matches the intended checks and that the artifacts regenerate.

The honest result is not that the framework is true. It is that the framework is falsifiable, the metric is scale-relative, and the validation suite knows the difference. That is a smaller claim than "a common framework for divergence," and it is the kind of claim that can be tested.

## 8. Links

- The project is local-first: `divergent-reality` (the repository is pending public release; the README records Phases 1–5 and the audit).
- Primary source: Kim, Ternstrom, Vance, Hinkle, and Pike, J. Phys. Org. Chem. 2027, 40(2), e70136, [DOI 10.1002/poc.70136](https://doi.org/10.1002/poc.70136) (CC-BY-NC 4.0).
- The book: [Computational Sovereignty](/book).
- Related: [The Engineering of Bounded Recursive Self-Improvement](/blog/2026-12-13-the-engineering-of-bounded-recursive-self-improvement), [The Self-Improving Agent: Engineering Autonomous Infrastructure Evolution](/blog/2026-12-14-the-self-improving-agent-engineering-autonomous-infrastructure-evolution).
- If you want to replicate: run the four experiment scripts, then the validation script, then `pytest -q`. The JSON and the test run are authoritative if the prose and the numbers disagree.