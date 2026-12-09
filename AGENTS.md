# AGENTS.md — EQAI Ecosystem development instructions

Read [README.md](README.md), [CHARTER.md](CHARTER.md), [PRINCIPLES.md](PRINCIPLES.md), [ROADMAP.md](ROADMAP.md) and [data classification](governance/data-classification.md) before working. Instructions here are project guidance, never a substitute for host security policies or user authorization.

- Treat registry entries as metadata, not authorization, API contracts, runtime health or legal determinations. Distinguish source-described, proposed and independently tested facts. Never fabricate evidence, implementation status, metrics or approvals.
- Preserve stable IDs; do not rename without a documented migration. Keep source links and commit SHA where available. Update schema, tests, generated catalog and changelog together. Do not use a live service endpoint as a CI dependency.
- Work on the requested repository and latest approved base. For portal changes, use `teamprotofelix/eqai` main as source of truth, a feature branch and PR, then `teamprotofelix/EQAI_PR` main for preview. Never merge production main without explicit user approval. Do not mix unrelated pending changes. The ecosystem repository has its own PR review; it is not the portal preview repository.
- Never move real examination or diagnosis data, unpublished applications, private repository references intended for internal use, API keys or credentials into public artifacts. Private visibility does not authorize storage. Refuse automatic permission elevation, unreviewed data transfers or policy updates.
- Proposed connections must remain labeled proposed until interface, permissions, integration tests and owner approval are documented. Preserve UNKNOWN on missing facts.
- No changes to live services merely because an architecture document describes them. No external calls beyond task authorization. No arbitrary license or affiliation claims.
- Run `python scripts/validate.py`, `python scripts/render_catalog.py --check`, and `python -m unittest discover -s tests -v`. Report actual results and untested areas. Do not report a CI run until verified on GitHub.

For a change, report scope, source/commit, files, decisions, tests, risk, open issues, PR/preview links if applicable, and merge status. See [CONTRIBUTING.md](CONTRIBUTING.md).

## Structured Knowledge (v0.2)

- Read [ontology/README.md](ontology/README.md), [graph/README.md](graph/README.md) and [Fact–Rule–Evidence](standards/fact-rule-evidence.md) before graph edits. Use typed IDs (`service:`, `concept:`, `agent:`, `domain:`); do not merge identical local IDs across namespaces.
- Keep proposed links separate from source-described links; do not infer permissions, service integration or official legal conclusions from graph traversal. Candidate nodes are excluded by default from queries.
- Do not hand-edit `graph/graph.json`: regenerate via `python scripts/build_graph.py` and run `python scripts/build_graph.py --check` in addition to existing checks. Examples must be synthetic; no real case records. Follow schema migration notes in [v0.2.0 release](releases/v0.2.0.md).

## Ecosystem Explorer (v0.3)

- Read [Explorer guide](explorer/README.md) and [v0.3.0 release](releases/v0.3.0.md). Keep the Explorer read-only, independent of portal deployment, and based on local versioned metadata. Never publish the entire source repository or its build output without explicit publication approval.
- Build with `python scripts/build_explorer.py`. Preserve the document and metadata allowlist, same-origin static fetches, strict text rendering, explicit proposed/candidate scope, and fail-closed SHA-256 consistency check. A hash is not a signature; a visibility filter is not access control.
- Run `node --test tests/*.test.mjs`, the new Python build tests, and the browser smoke test when available. The static output `.build/` is generated and ignored. Retain the existing checkout commit guard and CI checks. Report any browser, hosting, accessibility or runtime checks not performed.

## Explorer deployment (v0.3.1)

- Public builds require `explorer/publication.json` to match all declared inputs. Review any changed input (including document text and proposed relations) before running `python scripts/build_explorer.py --refresh-public-policy`; include the generated candidate policy in the PR. Never regenerate it automatically in CI.
- Verify both review and public builds. Only `main` of the designated ecosystem repository may deploy through the Pages job after all validation succeeds; do not deploy feature branches or the raw repository. Preserve existing CNAME, portal deployment separation, and maintainer review.

## Knowledge Intelligence (v0.4)

- Read [search evaluation](evaluation/search-evaluation.md). Search rankings are lexical relevance, not reliability, factual certainty or legal analysis. Never generate or merge purported source quotes from separate lines. Preserve exact document text, line number, hashes, record ID, relationship direction, reference and verification.
- Keep no-match UNKNOWN separate from invalid input. Candidate nodes and proposed edges require explicit opt-in; document mentions are not hidden. Do not send queries or snapshots to external services.
- Run `node --test tests/*.test.mjs` and `node scripts/evaluate_search.mjs .build/explorer/snapshot.json` after building; evaluate the public snapshot too. Do not weaken the gold queries to hide regressions. All public inputs, including `explorer/intelligence.mjs`, remain subject to the publication policy.
