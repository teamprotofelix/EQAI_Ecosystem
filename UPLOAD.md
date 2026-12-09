# v0.3.0 PR upload guide

대상: https://github.com/teamprotofelix/EQAI_Ecosystem

기준 main 커밋: `59c8c97686e5610a3fba6a465e9e832273c74b9d4786869972d060631904a5d8` (v0.2.0). 이 ZIP에는 **추가·수정된 파일만** 있다. 완전한 레포가 아니며 삭제 대상 파일은 없다. 기존 레포의 나머지 파일을 유지해야 한다. ZIP 자체를 레포에 올리지 않는다.

## 브라우저에서 PR 생성

1. ZIP을 별도 폴더에 압축 해제한다.
2. GitHub의 대상 레포에서 위 main 커밋을 확인하고 `feature/v0.3.0-ecosystem-explorer` 브랜치를 만든다. main이 변경됐다면 먼저 충돌을 확인한다.
3. 작업 브랜치의 루트에 압축 해제된 파일과 폴더를 동일 경로로 업로드한다. 기존 파일은 동일 위치에서 교체하고 기존 나머지 파일은 삭제하지 않는다. `.github/workflows/validate.yml` 및 `.gitignore`가 누락되지 않게 한다.
4. 커밋 메시지: `feat: add EQAI Ecosystem Explorer v0.3.0`.
5. `main`을 base로 PR을 생성한다. 제목: `feat: EQAI Ecosystem v0.3.0 — Ecosystem Explorer`. 본문은 [릴리스 안내](releases/v0.3.0.md)를 참고한다. 실제 PR 번호는 GitHub가 부여한다.
6. Files changed 및 Actions 결과를 검토한다. 운영 사이트와 공개 호스팅은 이번 PR에서 변경하지 않는다.

## Git 방식 (권장)

```sh
git clone https://github.com/teamprotofelix/EQAI_Ecosystem.git
cd EQAI_Ecosystem
git switch main
git pull --ff-only
git rev-parse HEAD
git switch -c feature/v0.3.0-ecosystem-explorer
```

압축 해제된 파일들을 clone한 레포 루트에 덮어쓴다. `.git` 폴더와 기존 나머지 파일은 보존한다. Git이 SHA-256 저장소를 지원해야 한다. 검증 후:

```sh
python -m pip install -r requirements-dev.txt
python scripts/validate.py
python scripts/render_catalog.py --check
python scripts/build_graph.py --check
python -m unittest discover -s tests -v
node --test tests/explorer.test.mjs
python scripts/build_explorer.py
git add -A
git diff --cached --stat
git diff --cached --check
git commit -m "feat: add EQAI Ecosystem Explorer v0.3.0"
git push -u origin feature/v0.3.0-ecosystem-explorer
```

`.build/`는 Git에 포함하지 않는다. `git diff`에서 삭제 파일이 없는지 확인한다. workflow 권한 문제가 있으면 권한 있는 인증 방식으로 다시 시도한다. 강제 push 또는 main 직접 변경은 하지 않는다.

## 실제 화면 확인

```sh
python scripts/build_explorer.py
python -m http.server 8080 --bind 127.0.0.1 --directory .build/explorer
```

`http://localhost:8080/`을 연다. 전체 레포를 웹 루트로 서빙하지 않는다. [Explorer 안내](explorer/README.md) 참고. GitHub Actions는 PR 생성 이후 확인한다.
