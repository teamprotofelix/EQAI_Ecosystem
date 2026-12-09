# v0.5.0 PR upload guide

Target: https://github.com/teamprotofelix/EQAI_Ecosystem

Base main: `9f4bb09415966fedba18a3f8045b1d09988cc267ae9d7da046b9f69e4ec4cb7f` (v0.4.0). This ZIP is a changed-file overlay only. No deletions. Keep the other repository files and CNAME unchanged. Do not upload the ZIP itself.

1. Extract ZIP. Create `feature/v0.5.0-connected-intelligence` from current `main`; if the base differs, reconcile before upload.
2. Upload extracted files at identical paths, including hidden `.github/workflows/validate.yml` and `explorer/publication.json`. Do not delete unchanged files.
3. Commit `feat: add read-only MCP and Explorer display preferences`.
4. Open a PR to `main`: `feat: EQAI Ecosystem v0.5.0 — Connected Intelligence`. GitHub assigns the PR number.
5. Review the [release scope](releases/v0.5.0.md), public policy and CI. PR runs must skip deploy. Do not refresh the publication policy blindly to silence a mismatch.
6. Merge only after approval; existing GitHub Pages Actions publish the validated static site. MCP remains local and requires an approved checkout/build.

## Full-checkout verification

```sh
python -m pip install -r requirements-dev.txt
python scripts/validate.py
python scripts/render_catalog.py --check
python scripts/build_graph.py --check
python -m unittest discover -s tests -v
node --test tests/*.test.mjs
python scripts/build_explorer.py --public --output .build/public
node scripts/evaluate_search.mjs .build/public/snapshot.json
node scripts/smoke_mcp.mjs .build/public
```

For browser checks: `python -m pip install playwright==1.57.0`, `python -m playwright install chromium`, then `python scripts/smoke_explorer.py --site .build/public` and `python scripts/smoke_preferences.py --site .build/public`. CI performs both review/public smoke modes. Do not commit `.build` output. After merge verify https://ecosystem.moip.ai.kr/ and actual client setup separately.
