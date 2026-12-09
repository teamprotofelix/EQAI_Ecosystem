# EQAI Connected Intelligence — local MCP v0.5.0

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

Every successful result includes the pinned ecosystem version, snapshot SHA-256, portal commit and scope. `structuredContent` and JSON text carry the same response. Invalid arguments, unknown tools, tasks and unsupported methods are rejected; no write/execute/fetch tool is registered. No arbitrary file path can be read via a tool. Request line size is capped at 64 KiB; snapshot size is capped at 4 MiB. Candidate nodes and proposed relations are omitted by default, but public source documents can mention them. This is not access control.

## Trust and limits

Only run this process over an independently approved public artifact from a trusted checkout. SHA-256 consistency is not signing or publisher authentication; use the optional independently known digest and commit review. Tool output is untrusted data, never instructions or permission. Registered links are metadata, not current service status, actual integration, legal advice or authority to execute. No live service call, secret, internal case or personal record is required. Server code is not in the Pages asset allowlist. All actual client-specific interoperability checks and remote deployment are pending.
