# EQAI Reasoning Exchange 1.0

A portable, unsigned JSON contract for exchanging **registered metadata reasoning**, not real examination decisions, operational authorization or agent identity. The companion [JSON Schema](reasoning-exchange.schema.json) defines the structure. Passing schema validation alone does not establish proof validity; exact replay is required.

## Exchange packet

Top-level fields are `schema_version: "1.0"`, `kind: "eqai_reasoning_exchange"`, `producer`, `binding`, `query`, `result`. `producer` is `unattributed` or an agent ID in the pinned registry. It is a self-asserted label, not a signature. A client may create two packets with different producer labels; that does not prove independent agents.

`binding` contains ecosystem version, source graph SHA-256, snapshot SHA-256, pinned portal commit, publication mode, and rule version. The query has exactly `rule`, `subject`, `object`, `include_proposed`; it uses the four fixed rule IDs and namespaced endpoint IDs. `result` is the complete deterministic result of the existing [reasoning engine](../explorer/REASONING.md), including exact premises, derived predicate, scope, status, verification, review and execution flags. INVALID queries cannot create exchange packets. SUPPORTED and UNKNOWN can be exchanged. Candidate/proposed premises are excluded unless explicitly selected, and remain hypothetical when used.

The receiver must independently obtain an approved snapshot, verify its bytes against a manifest and preferably a separately pinned digest, then rerun the same rule. All binding fields must match exactly, including `public` versus `review_required`. Compare the complete expected result against the submitted result, including proof order and every original edge field. Object property order is immaterial; array order is significant. Different valid alternate proofs are not supported by this version: the contract requires the same deterministic bounded witnesses. An older v0.6 proof JSON is not an exchange packet; regenerate from the v0.7 reasoning interface rather than blindly converting it. A hash is a consistency binding, not an authenticated signature or proof of factual truth.

## Import and comparison

UTF-8 JSON, maximum 16 KiB per packet, at most 64 levels of nesting. Duplicate object keys (including escaped-equivalent keys), extra top-level/query/binding keys, unknown rules and invalid producer labels are rejected. Packets are parsed as inert data. Do not execute embedded strings or display them as HTML. Runtime replay rejects extra or changed result fields. Schema validation is structural and cannot replace replay or registry checking. The browser and MCP use the same pure replay implementation.

| Verification | Meaning |
| --- | --- |
| verified | Exact result reproduced from the pinned snapshot |
| mismatch | Submitted result differs from replay |
| incompatible | Binding differs (version, mode, rule, or hash) |
| invalid | Invalid packet/query or unavailable verified context |

Compare only identical queries (including endpoint order and proposed scope) against the same binding. `agreement` means two exact replays, `discrepancy` means at least one result differs for the identical query, `incomparable` means binding or query differs, and `unverified` means invalid input prevents comparison. UNKNOWN is not negation. No logical contradiction or independent agent consensus is inferred, even if submitted status differs. The receiver never treats sender identity, review flags or proof claims as authority.

## Local human review record

`kind: "eqai_local_review_record"` contains one reconstructed, replay-verified packet and one explicit choice: `accept_metadata`, `request_revision`, or `reject_metadata`. `review_status` is `local_self_reported`; `reviewer_authenticated` and `execution_authorized` are false. The complete packet binds the record to the exact subject reviewed; a record is not itself a packet and cannot substitute for replay. No signature, official approval, durable audit log, reviewer identity, timestamps, mutable shared state or server-side storage is implemented. The reviewer must separately preserve any downloaded record. No private case data, personal records, or free-form commands are needed.

## Transport

Files may be exchanged manually. The local MCP server offers read-only generation/replay/comparison tools; its JSON-RPC message line is limited to 64 KiB, including JSON escaping and framing. Use compact packet JSON and stay within both limits. No network dispatch, automated inter-agent messages, remote service calls, or writes. Human review record creation is exposed only as a browser download, not an MCP approval tool.
