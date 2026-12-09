# v0.7.0 PR upload guide

Target: https://github.com/teamprotofelix/EQAI_Ecosystem

Base main: `47dcc76da5a78e0909af0d1a63f0ec65842765561ee5b5f0ab108b2aff42bf0a` (v0.6.0). This archive is a changed-file overlay, not a full checkout. No deletions. Keep all unrelated files and CNAME.

1. Extract ZIP. Create `feature/v0.7.0-collaborative-intelligence` from current `main`; reconcile if the base has moved.
2. Upload extracted files at the same paths on that branch, including hidden `.github/workflows/validate.yml` and `explorer/publication.json`. Do not upload the ZIP itself or overwrite main directly.
3. Commit `feat: add reasoning exchange and collaborative proof replay`.
4. Open PR to `main`: `feat: EQAI Ecosystem v0.7.0 — Collaborative Intelligence`. GitHub assigns the PR number.
5. Review [scope](releases/v0.7.0.md), publication inputs, CI and browser smoke. Deployment must be skipped in PR runs. Do not blindly refresh the public policy to bypass a mismatch.
6. Merge only after maintainer approval. Existing Pages Actions publish the validated site. Verify version and the reasoning and collaboration pages on desktop/mobile after deployment.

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
