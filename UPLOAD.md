# v0.3.1 PR upload guide

Target: https://github.com/teamprotofelix/EQAI_Ecosystem

Base main: `97404642680d4f078d328bb956cb0d0022bc2eec51d32704eab907520d70c311` (v0.3.0). ZIP contains only added and changed files. No deletions. Keep all other files including CNAME. Do not upload the ZIP itself.

## GitHub web

1. Extract ZIP. Create a **new** branch from the latest `main`: `feature/v0.3.1-explorer-deployment`. Check the base hash; if it has changed, reconcile before uploading.
2. On that branch, upload the extracted contents to the repository root, preserving each relative path. Replace files at the same paths. Include the hidden `.github/workflows/validate.yml` file; do not delete unrelated files.
3. Commit `feat: deploy EQAI Explorer with validated GitHub Pages artifact`.
4. Create PR: base `main`, compare `feature/v0.3.1-explorer-deployment`. Suggested title `feat: EQAI Ecosystem v0.3.1 — Explorer Deployment`. GitHub assigns the number. See [PR scope and checklist](releases/v0.3.1.md).
5. Confirm CI passes and deployment is skipped on the PR. Review all public inputs. Set Pages Source to GitHub Actions and retain custom domain. Merge only after approval. Merging main can automatically deploy the website.

## Git alternative (recommended if hidden files are missed)

```sh
git clone https://github.com/teamprotofelix/EQAI_Ecosystem.git
cd EQAI_Ecosystem
git switch main
git pull --ff-only
git rev-parse HEAD
git switch -c feature/v0.3.1-explorer-deployment
```

Copy extracted contents to the clone root, retaining paths and exact UTF-8/LF bytes. Git must support SHA-256 repositories. Do not copy `.git`, remove existing files, or directly push main. Then:

```sh
python -m pip install -r requirements-dev.txt
python scripts/validate.py
python scripts/render_catalog.py --check
python scripts/build_graph.py --check
python -m unittest discover -s tests -v
node --test tests/explorer.test.mjs
python scripts/build_explorer.py --public --output .build/public
git add -A
git diff --cached --check
git diff --cached --stat
git commit -m "feat: deploy EQAI Explorer with validated GitHub Pages artifact"
git push -u origin feature/v0.3.1-explorer-deployment
```

If the policy fails, compare inputs and base revision; do not blindly refresh it. Review every change before regenerating the policy in the PR. `.build` output is ignored by Git. Settings, DNS, deployment, and actual site verification must be confirmed separately.
