# EQAI Ambient receipt and review contract 1.0

## Boundary and pipeline

`runAmbient(ctx, input)` takes exactly `{context, feedback}`. `context` is the [work context](work-context.md); `feedback` is null or a [feedback dataset](feedback.md) bound to the same snapshot. The caller must verify the actual snapshot bytes, manifest and approved revision before use. Input is explicit; no observed events, free-form case data, identity, network calls, persistence or tool execution. Candidate nodes and proposed relations are excluded by the context/search/rule scope. The pipeline reuses existing engines without changing them:

1. `recommendContext`: baseline service, concept and agent ranking; each row's `evidence` contains zero-based indexes into `stages.context.edges`, a deduplicated array of exact original relation records. Editorial signals remain separate from evidence.
2. `retrieve`: search the selected recommended concept (focus if present, else first concept), by registered English label, in concept scope, up to three results; preserve exact source and match fields. If no concept, skip explicitly.
3. `createExchange` and `verifyExchange`: choose the first supported rule preview from the context engine's fixed ordering. Preserve the complete unsigned exchange packet and verify its replay matches the preview. If no supported rule, skip explicitly. The proof is not legal reasoning, actual service execution or independent agent consensus.
4. Optional `analyzeFeedback`: validate the whole dataset, preserve normalized input, offsets and train/holdout metrics. This is an independent advisory comparison; the baseline recommendation is unchanged. A regression or insufficient feedback is reported, not activated. For full case-level adaptive evaluation use Adaptive Explorer. Invalid feedback or a failed proof consistency check fails the entire workflow.

Receipt status `matched`/`unknown` reflects the recommendation; `invalid` is an error and is not an exportable receipt. Stage statuses retain their own meanings. Proof replay `verified` asserts exact deterministic replay only.

## Binding and replay

The envelope fixes ecosystem, graph SHA-256, snapshot SHA-256, portal commit, publication mode and all participating engine versions. `replayAmbient(ctx, receipt)` reruns the input with the trusted snapshot and compares the entire resulting record, ignoring object key order but preserving array order. `verified`, `mismatch`, `incompatible` and `invalid` are separate. `parseAmbient` rejects duplicate JSON keys, nesting beyond 64 and UTF-8 bytes over 24 KiB. Feedback retains its 16 KiB / 24-pair limit. The receipt uses compact JSON and fails closed if too large; the MCP request framing limit remains 64 KiB. The [JSON Schema](ambient-receipt.schema.json) checks the envelope and selected structural invariants, **not semantic proof validity**. Always replay. No signature, identity authentication, trusted timestamp or immutable audit ledger; a party able to create a new valid receipt can do so. Do not claim origin or authorization from replay.

`createAmbientReview` requires an exactly replayed receipt and one fixed decision: `acknowledge_metadata`, `request_more_evidence`, `reject_suggestion`. Notes include the recomputed receipt, `reviewer_authenticated:false`, `approval_granted:false`, `policy_changed:false`, `execution_authorized:false`. They are local self-reports only. They do not change policy, open a PR, persist to a server or trigger service calls. No review/approval write tool is registered in MCP. Exported notes are not replay receipts; extract the nested receipt to replay it. Do not upload actual internal feedback or records to public repositories.

## Operational requirements outside v1.0

Actual workplace event monitoring, persistent audit, authenticated approvals, remote MCP, automated execution and deployment of new policies need separate security/privacy design, authorized service contracts, independent evaluation and maintainer approval. Revert a reviewed release PR to restore the prior approved version; the existing public-input hash policy and Pages gate are retained.
