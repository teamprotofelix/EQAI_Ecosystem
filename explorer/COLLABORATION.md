# Collaborative Intelligence / v0.7.0

Open **지식 협력 / Collaboration / 知識協力** from Explorer. The page uses the same versioned snapshot, Light/Dark/System preference and Korean/English/Japanese interface language. Original premises remain unchanged.

1. In Knowledge Reasoning, select a rule and endpoints, run it, choose an optional unauthenticated producer label, and download the exchange packet. The existing proof JSON export is unchanged. INVALID results cannot create a packet; UNKNOWN can.
2. Exchange the JSON file manually with another user or compatible local MCP client. Use the exact same version, snapshot SHA-256 and publication mode. Do not insert case records or personal data.
3. In Collaboration, select the file in A or B. Each file is replayed against the verified current snapshot. Inspect the reproduced original proof. A mismatch or incompatible binding cannot produce a verified download.
4. Load a second packet to compare. The example button creates two packets from the same query with different conceptual producer labels for demonstration only. It is not actual inter-agent communication or independent consensus.
5. Choose a verified packet and an explicit human review opinion, then download its local review record. A self-reported opinion is not authenticated approval. Clearing/replacing a packet resets the opinion. Unverified packets cannot be reviewed through this workflow.

The [exchange contract](../standards/reasoning-exchange.md) and [JSON Schema](../standards/reasoning-exchange.schema.json) define the format. The browser uses `collaboration.mjs` for exact replay; `collaboration-ui.mjs` handles presentation and local file selection. All uploaded content stays in page memory. Files are not sent to a server, stored in localStorage, automatically merged or used to modify the source graph. Reload clears the session. Review records are downloaded only by explicit user action. The only preexisting localStorage data are display preferences. Remote messaging, authentication and shared review persistence are outside this release.
