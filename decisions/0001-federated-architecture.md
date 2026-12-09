# ADR-0001 — Federated ecosystem architecture

Status: proposed for adoption (2026-12-09)

Context: EQAI already presents independently hosted service cards and research. Consolidating all code and data would create broad coupling and unclear access boundaries.

Decision proposal: separate the central knowledge repository from portal production/preview and individual services. Track stable IDs, source-described relations and versioned conventions. Consume approved metadata snapshots rather than a live dependency.

Alternatives: monorepo (simplifies shared builds, increases coupling); portal-only documentation (low overhead, insufficient cross-project knowledge); separate federation (selected proposal).

Consequences: ownership and data classification must be maintained; synchronization and review have overhead. Actual service integration is not implied. Revisit after registry and portal integration prototypes.
