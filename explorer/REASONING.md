# Knowledge Reasoning / v0.6.0

## Contract 1.0

The deterministic engine in `reasoning.mjs` operates on the existing versioned graph or Explorer snapshot, not on arbitrary external facts or executable user-defined rules. Four fixed rules (rule version `1.0.0`) use typed, directed premise relationships. The result is a derived metadata claim, not an assertion of legal correctness, operational integration, or authorization. No inference is persisted into the graph.

| Rule ID | Inputs | Required directed premises | Derived predicate |
| --- | --- | --- | --- |
| shared_domain | service A, distinct service B | belongs_to(A,D), belongs_to(B,D), D is a domain; classification | shares_registered_domain |
| technology_concept | service A, concept C | uses(A,B), illustrates(B,C), B is a service; source_described | indirect_metadata_association |
| concept_ancestor | concept A, distinct concept C | Directed concept-only is_a chain, classification, 1–8 edges | registered_ancestor |
| agent_domain | agent A, domain D | associated_with(A,S), belongs_to(S,D), S is a service; classification | indirect_role_domain |

For each required verification status, an explicitly included `proposed` premise is accepted as hypothetical only. Default scope excludes proposed edges and candidate nodes. Candidate edges must be proposed. The result's proof-level verification distinguishes `registered_metadata` from `proposed`. The conclusion is `registered_metadata` only when at least one complete non-proposed proof exists. Registered metadata itself is not independent empirical verification.

The ancestor algorithm uses directed BFS with a visited set, prioritizing non-proposed proofs, then shortest length and deterministic edge order. Maximum depth is eight; it returns one witness rather than all possible paths. The other rules return up to eight distinct witnesses, ranked with non-proposed proofs first and stable lexical ordering; truncation is explicit. Input graphs are limited to 500 nodes and 2,000 edges. Duplicate IDs, duplicate edge triples, invalid endpoints, invalid verification, self-edges and non-proposed candidate edges are rejected. Unknown node, excluded candidate and insufficient rule witness yield UNKNOWN, not negation. Invalid query, unsupported rule, wrong endpoint type or identical endpoints produce INVALID. No recursion of derived conclusions, no negation-as-failure, no LLM, no arbitrary executable rule code.

A proof contains the exact six source edge fields (source, target, predicate, verification, description, reference), not generated substitute quotations. The result contains rule ID/version, query, ecosystem version, graph hash and portal commit where supplied, `review_status: not_reviewed` and `execution_authorized: false`. The Explorer adds the verified snapshot digest and publication mode to the export. Hashes provide consistency, not signatures. Treat imported proof data as untrusted; replay the rule against the independently approved graph/snapshot rather than trusting a JSON conclusion.

## Use

From the generated Explorer, click **지식 추론 / Knowledge Reasoning / 知識推論**. It opens a separate static page sharing the existing theme and language settings. Select a rule and the two typed endpoints; candidate nodes require explicit opt-in. Run inference, inspect each premise and export the result. Switching conditions clears the previous proof; switching UI language preserves the result, IDs and original premise descriptions. The page checks the snapshot SHA-256, schema, publication agreement and expected release before showing its controls.

```sh
node scripts/reason_graph.mjs --rules
node scripts/reason_graph.mjs technology_concept service:marie-control concept:evidence
node scripts/reason_graph.mjs concept_ancestor concept:evidence concept:knowledge-artifact --include-proposed
node scripts/evaluate_reasoning.mjs graph/graph.json
```

The CLI hashes the local graph bytes and prints JSON. It trusts the checked-out graph; verify its Git revision and `scripts/build_graph.py --check` first. It exits 2 on invalid input, not on UNKNOWN. The MCP server's six existing read-only tools are unchanged; this new reasoning API is currently a browser/CLI module, not an additional MCP tool. No external calls or private case data are used.

## Evaluation

`tests/reasoning.test.mjs` exercises synthetic multi-hop, cycle, scope, invalid-input, source-fidelity, deterministic ordering and truncation behavior. `evaluation/reasoning-queries.json` fixes 20 curated queries over the existing real graph metadata (10 supported, 8 unknown, 2 invalid). The evaluation checks expected statuses, verification labels, exact source edges and specified intermediate witnesses. This regression set is not a measure of general inference, factual truth or legal accuracy. CI runs it on the graph and both generated snapshots. Browser smoke checks navigation, hash rejection, theme/locale, scope, proof download and mobile widths.
