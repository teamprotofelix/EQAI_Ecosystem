# v1.0.0 PR upload guide

Target: https://github.com/teamprotofelix/EQAI_Ecosystem

Base main: `1356890949d24990ba7302918d627f48616d1ecea2e217ba648d67e33dcd969a` (v0.9.0). This archive is a changed-file overlay, not a full checkout. No deletions. Keep all unrelated files and CNAME.

1. Extract ZIP. Create `feature/v1.0.0-ambient-ai-ecosystem` from current `main`; reconcile if the base has moved.
2. Upload extracted files at the same paths on that branch, including hidden `.github/workflows/validate.yml` and `explorer/publication.json`. Do not upload the ZIP itself or overwrite main directly.
3. Commit `feat: integrate Ambient Workspace and replayable intelligence pipeline`.
4. Open PR to `main`: `feat: EQAI Ecosystem v1.0.0 — Ambient AI Ecosystem`. GitHub assigns the PR number.
5. Review [scope](releases/v1.0.0.md), publication inputs, CI and browser smoke. Deployment must be skipped in PR runs. Do not blindly refresh the public policy to bypass a mismatch.
6. Merge only after maintainer approval. Existing Pages Actions publish the validated site. Verify version and the reasoning, collaboration, context, adaptive and ambient pages on desktop/mobile after deployment.

## Full-checkout verification

```sh
python -m pip install -r requirements-dev.txt
python scripts/validate.py
python scripts/render_catalog.py --check
python scripts/build_graph.py --check
python -m unittest discover -s tests -v
node --test tests/*.test.mjs
python scripts/build_explorer.py
python scripts/build_explorer.py --public --output .build/public
node scripts/evaluate_search.mjs .build/public/snapshot.json
node scripts/smoke_mcp.mjs .build/public
node scripts/evaluate_reasoning.mjs graph/graph.json
node scripts/evaluate_reasoning.mjs .build/public/snapshot.json
node scripts/evaluate_collaboration.mjs .build/public
python scripts/validate_exchange_schema.py .build/public
```

For browser checks install Playwright 1.57.0 and Chromium, then run `python scripts/smoke_reasoning.py --site .build/public` from repo root. Also run `python scripts/smoke_collaboration.py --site .build/public`. CI runs previous smoke tests and both snapshot modes. Do not commit `.build` artifacts.

Additional v0.8 checks: `python scripts/validate_context_schema.py`, `node scripts/evaluate_context.mjs .build/public`, `python scripts/smoke_context.py --site .build/public`. Run both public and review modes in CI.

Additional v0.9 checks: `python scripts/validate_feedback_schema.py`, `node scripts/evaluate_adaptive.mjs .build/public`, `python scripts/smoke_adaptive.py --site .build/public`. Run both publication modes. Never upload actual feedback or analysis files containing nonpublic information.

Additional v1.0 checks: `node scripts/evaluate_ambient.mjs .build/public`, `python scripts/validate_ambient_schema.py .build/public`, `python scripts/smoke_ambient.py --site .build/public`. Run both publication modes in CI. Verify the 41 reviewed input hashes, 29 generated web files, 16 local read-only MCP tools, all regression suites and main-only Pages gate. Do not commit downloaded feedback, receipts, reviews, or generated site files.
