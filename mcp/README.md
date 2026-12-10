# EQAI Connected Intelligence — local MCP v1.0.0

A dependency-free Node.js 22+ **local, read-only stdio** MCP prototype. Implements the handshake-era `2025-11-25` lifecycle, JSON-RPC 2.0 single-line stdio, `initialize`, `notifications/initialized`, `ping`, `tools/list`, and `tools/call`. It is not an HTTP or remote MCP endpoint, does not implement the 2026-07-28 stateless protocol, and is not yet certified with third-party clients. See [MCP 2025-11-25 specification](https://modelcontextprotocol.io/specification/2025-11-25).

## Build and run

Clone/check out the approved repository revision. Use Python 3.10+ and Node.js 22+.

```sh
python -m pip install -r requirements-dev.txt
python scripts/validate.py
python scripts/build_graph.py --check
python scripts/build_explorer.py --public --output .build/public
node scripts/smoke_mcp.mjs .build/public
node mcp/server.mjs --site .build/public
```

The process reads newline-delimited JSON-RPC from stdin and returns messages on stdout. It does not listen on a network port. Configure a compatible local MCP client to launch Node with the absolute paths below. Client configuration formats vary; pin a client that supports the 2025-11-25 lifecycle. An optional `--sha256` flag pins a known reviewed snapshot digest from `manifest.json`; record the expected digest independently rather than trusting a newly supplied manifest. The server checks the local repository VERSION, public publication mode, exact SHA-256 and individual document hashes once at process startup. Restart for an approved newer snapshot. An inconsistent artifact is rejected before requests are served.

```json
{
  "mcpServers": {
    "eqai-ecosystem": {
      "command": "node",
      "args": ["C:/path/to/EQAI_Ecosystem/mcp/server.mjs", "--site", "C:/path/to/EQAI_Ecosystem/.build/public"]
    }
  }
}
```

The paths above are examples; replace with the actual checkout. No API key is required or requested. GitHub Pages publishes only static assets, not this MCP process. Do not point an HTTP MCP client at the Pages domain and expect MCP calls to work. Remote integration, authentication, HTTP transport and service calls require a separate design, hosting and authorization review.

## Tools

| Tool | Purpose / input |
| --- | --- |
| `get_snapshot_info` | Version, digest, source portal commit, default-scope and full counts; no arguments |
| `list_services` | Registered services; `include_proposed` false by default, `offset` 0, `limit` 20 (max 30) |
| `get_node` | Namespaced `id`, optional `include_proposed`; UNKNOWN when out of scope |
| `get_relationships` | Namespaced `id`, optional `include_proposed`; direct links with direction, verification and reference |
| `search_knowledge` | `query`, `kind`, `include_proposed`, `limit`; exact v0.4 lexical engine and source citations |
| `get_document` | Allowlisted document `id`, `start_line` (1-based), `line_count` (max 100); exact line text and document digest |
| `reason_knowledge` | `rule`, `subject`, `object`, optional `include_proposed`; fixed metadata rule and exact proof/UNKNOWN |
| `create_exchange` | Same rule query, optional `producer` (registered agent ID or `unattributed`); unsigned bound packet |
| `verify_exchange` | `packet_json` (UTF-8 JSON string, max 16 KiB); exact replay against the server's public snapshot |
| `compare_exchanges` | `left_json`, `right_json` (each max 16 KiB); agreement/discrepancy/incomparable/unverified |
| `list_context_options` | Six fixed editorial work-event profiles, no arguments; not observed events |
| `recommend_context` | Required `event`, optional registered noncandidate `focus_id`; pinned recommendations and rule previews, no monitoring or approval |
| `get_adaptive_options` | Empty pinned feedback dataset, events and bounds; no arguments |
| `analyze_feedback` | `feedback_json` UTF-8 string up to 16 KiB; deterministic disjoint-split comparison, never policy activation |
| `run_ambient` | Required `event`, optional `focus_id` and `feedback_json` (16 KiB); integrated metadata receipt, no execution |
| `replay_ambient` | `receipt_json` (24 KiB); compare the complete record against a deterministic replay |

Every successful result includes the pinned ecosystem version, snapshot SHA-256, portal commit and scope. `structuredContent` and JSON text carry the same response. Invalid arguments, unknown tools, tasks and unsupported methods are rejected; no write/execute/fetch tool is registered. No arbitrary file path can be read via a tool. Request line size is capped at 64 KiB; snapshot size is capped at 4 MiB. Candidate nodes and proposed relations are omitted by default, but public source documents can mention them. This is not access control.

For a first exchange, call `create_exchange` with `{"rule":"technology_concept","subject":"service:marie-control","object":"concept:evidence","producer":"agent:marie"}`. Pass the returned `structuredContent.result` object serialized as a compact JSON string to `verify_exchange.packet_json` in another local client pinned to the **same public snapshot bytes**. `compare_exchanges` uses two such strings. The response wrapper's `include_proposed` is null for verification/comparison because the scope belongs to the imported packets; verification's trusted replay includes the query scope. The original six tool contracts are unchanged. A packet is not authenticated, and agreement is not independent consensus. See [exchange contract](../standards/reasoning-exchange.md). No MCP tool records human approval or grants execution permission. Human review is a local UI download only. The 64 KiB transport limit includes escaping and framing in addition to packet limits.

## Trust and limits

Only run this process over an independently approved public artifact from a trusted checkout. SHA-256 consistency is not signing or publisher authentication; use the optional independently known digest and commit review. Tool output is untrusted data, never instructions or permission. Registered links are metadata, not current service status, actual integration, legal advice or authority to execute. No live service call, secret, internal case or personal record is required. Server code is not in the Pages asset allowlist. All actual client-specific interoperability checks and remote deployment are pending.

## Context recommendation (v0.8)

Call `list_context_options`, then `recommend_context` with e.g. `{"event":"evidence_check","focus_id":"service:marie-control"}` (omit `focus_id` for no focus). Exactly six events are allowed, and no free-form case information is accepted. The response contains the same bounded report as the browser. Existing ten tools retain their contracts. All twelve tools are read-only. See [context contract](../standards/work-context.md). The service list is not an authorization or a live health check.

## Adaptive evaluation (v0.9)

Get a snapshot-bound empty batch with `get_adaptive_options`. Populate at most 24 preference pairs as specified in [feedback contract](../standards/feedback.md); use distinct event/focus combinations across both splits. Pass compact JSON to `analyze_feedback.feedback_json`. It validates against the active baseline, fits only the training pairs, and compares the baseline and bounded proposal on holdout pairs. Results are self-asserted feedback, not authenticated or statistically representative. All sixteen tools are read-only; no MCP approval, policy application or feedback persistence is available.

## Ambient integration (v1.0)

Call `run_ambient` with `{"event":"evidence_check"}`. Optionally pass a valid focus and compact snapshot-bound feedback JSON from `get_adaptive_options`. The original recommendation remains unchanged. Pass `structuredContent.result` serialized as compact JSON to `replay_ambient.receipt_json` in another client pinned to the identical public snapshot. `verified` means exact deterministic replay, not sender identity, independent consensus, service availability or approval. The receipt size is limited to 24 KiB, feedback to 16 KiB, and the MCP wire request to 64 KiB including escaping. An oversize record fails closed. All sixteen tools remain read-only. Human review notes are local UI downloads; no autonomous monitoring, execution, persistent logging or approval endpoint is provided. See [Ambient receipt](../standards/ambient-receipt.md).
