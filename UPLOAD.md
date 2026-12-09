# v0.4.0 PR upload guide

Target: https://github.com/teamprotofelix/EQAI_Ecosystem

Base main: `4d4117e24c562c4d046cf3f7f0da5a26b8588fccb2fc3b84f88f69a816418dd1` (v0.3.1). ZIP contains only added and changed files. No deletions. Keep all other files including CNAME. Do not upload the ZIP itself.

## GitHub web

1. Extract ZIP. Create a **new** branch from the latest `main`: `feature/v0.4.0-knowledge-intelligence`. Check the base hash; if it has changed, reconcile before uploading.
2. On that branch, upload the extracted contents to the repository root, preserving each relative path. Replace files at the same paths. Include the hidden `.github/workflows/validate.yml` file; do not delete unrelated files.
3. Commit `feat: add evidence-based Knowledge Intelligence v0.4.0`.
4. Create PR: base `main`, compare `feature/v0.4.0-knowledge-intelligence`. Suggested title `feat: EQAI Ecosystem v0.4.0 — Knowledge Intelligence`. GitHub assigns the number. See [PR scope and checklist](releases/v0.4.0.md).
5. Confirm CI passes and deployment is skipped on the PR. Review all public inputs. Set Pages Source to GitHub Actions and retain custom domain. Merge only after approval. Merging main can automatically deploy the website.

## Git alternative (recommended if hidden files are missed)

```sh
git clone https://github.com/teamprotofelix/EQAI_Ecosystem.git
cd EQAI_Ecosystem
git switch main
git pull --ff-only
git rev-parse HEAD
git switch -c feature/v0.4.0-knowledge-intelligence
```

Copy extracted contents to the clone root, retaining paths and exact UTF-8/LF bytes. Git must support SHA-256 repositories. Do not copy `.git`, remove existing files, or directly push main. Then:

```sh
python -m pip install -r requirements-dev.txt
python scripts/validate.py
python scripts/render_catalog.py --check
python scripts/build_graph.py --check
python -m unittest discover -s tests -v
node --test tests/*.test.mjs
python scripts/build_explorer.py --public --output .build/public
node scripts/evaluate_search.mjs .build/public/snapshot.json
git add -A
git diff --cached --check
git diff --cached --stat
git commit -m "feat: add evidence-based Knowledge Intelligence v0.4.0"
git push -u origin feature/v0.4.0-knowledge-intelligence
```

If the policy fails, compare inputs and base revision; do not blindly refresh it. Review every change before regenerating the policy in the PR. `.build` output is ignored by Git. Settings, DNS, deployment, and actual site verification must be confirmed separately.
