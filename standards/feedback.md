# EQAI context preference feedback 1.0

The [schema](feedback.schema.json) describes a finite, local, self-asserted dataset. Only event/focus choices, two registered service IDs, explicit split and public snapshot binding are accepted. No free text, identity, real case ID, timestamp, credential, commands, arbitrary facts or approval fields. `origin` is `user_selected` or `synthetic`, not an authenticated assertion. Never relabel synthetic data as actual feedback. No telemetry or persistent collection is implemented.

## Input and validation

Create the empty dataset with `emptyFeedback(ctx)` or `get_adaptive_options` over a verified snapshot. Its binding fixes ecosystem version, graph SHA-256, snapshot SHA-256, source portal commit, publication mode and active context policy version. A pair has exactly `context` (as in [Work Context](work-context.md)), `preferred_id`, `other_id`, `split` (`train` or `holdout`). For example:

```json
{"context":{"schema_version":"1.0","event":"research_exploration","focus_id":null},"preferred_id":"service:markush-research","other_id":"service:ai-spacetime-lab","split":"train"}
```

Maximum 24 pairs, 16 KiB JSON input; reject duplicate keys, excessive nesting, duplicate event/focus across or within splits, stale binding, invalid fields, equal services, and pairs whose service IDs do not both occur in the original bounded context recommendation. Membership and duplicate-context checks are runtime constraints beyond JSON Schema. Candidate and proposed relationships cannot enter because baseline `recommendContext` excludes them. Imported data is replayed against the caller-verified snapshot. Empty feedback is allowed but insufficient for a proposal. Dataset order is normalized by context ID. No automatic migration across snapshots, even if topology is unchanged.

## Fitting and evaluation

For each (event, service), count preferred and other selections in training only. If the absolute net count is below 2, offset is zero; otherwise offset = 2 × net count clipped to [-4,+4]. Only nonzero offsets are emitted. Re-rank exactly the baseline displayed service list, using baseline score plus offset, descending then stable ID ascending. Never add a new service, change the original score, modify the active policy, or recompute downstream concept/agent/rule suggestions under the experimental order. Compare the positions of the explicitly preferred and other service only. Unjudged services are not assumed negative. `training` and `holdout` report pair counts, correct order counts for each ranking, improvements and regressions. Per-case rankings and applied offsets make the result reproducible.

At least two train and two holdout contexts are needed. Status: `invalid` if input fails; `insufficient_feedback` if either split is too small; `regression` if any holdout pair worsens; `review_candidate` if at least one improves and none worsens; otherwise `no_improvement`. A regression blocks the candidate even if aggregate counts improve. This is a small exploratory pairwise metric, **not** measured generalization, calibration, actual user satisfaction, service performance, or legal accuracy. Distinct contexts prevent exact overlap, not semantic leakage; user-selected holdout is not an independent test set. Repeated experimentation can overfit; require independently collected validation before any policy PR.

## Human review and rollback

The UI can export a note with the complete recomputed report and a decision (`request_policy_pr`, `request_more_evidence`, `reject_proposal`). PR request is allowed only for a `review_candidate` and a user-selected batch; synthetic data cannot request a PR. Origin and reviewer are not authenticated; the note grants no approval, policy change or execution authority. It creates no GitHub PR. Actual change requires a separately reviewed PR, version bump, independent evaluation, public-data review and regression tests. Revert the reviewed PR to restore the previous policy. No activation method or write API exists. All files remain local unless explicitly transferred by the user; do not publish real internal feedback. No personal data or real cases should enter the system.
