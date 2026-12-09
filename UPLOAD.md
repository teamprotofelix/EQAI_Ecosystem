# v0.2.0 upload / PR 생성 방법

대상: https://github.com/teamprotofelix/EQAI_Ecosystem. 기준 main 커밋: `da359838f97a0a7404b02575d0f4ad535b4566b44352c35fa9ea977387ca9604`. 기존 49개 파일에 대한 전체 업데이트 ZIP이며 레포 루트에 파일을 담고 있다. 삭제할 파일은 없다. ZIP 자체만 올리지 않는다. 운영 EQAI 사이트 및 별도 preview에는 변경하지 않는다.

## 방법 A — GitHub 웹

1. ZIP을 압축 해제한다. 대상 레포의 main 기준으로 `feature/v0.2.0-structured-knowledge` 브랜치를 생성한다. main이 기준 커밋 이후 변경되었다면 변경을 비교하고 충돌을 해결한 뒤 진행한다.
2. 반드시 새 브랜치에서 Add file → Upload files를 선택한다. 압축 해제된 폴더 안의 내용(README.md, registry/, ontology/, .github/ 등)을 루트에 올린다. `.github` 폴더 등 숨김 파일도 포함한다. 파일 구조가 유지되는지 확인한다. 웹에서 workflow/폴더 업로드가 되지 않으면 방법 B를 사용한다.
3. `Prepare EQAI Ecosystem v0.2.0 structured knowledge` 메시지로 작업 브랜치에 커밋한다.
4. Pull requests → New pull request에서 base `main`, compare `feature/v0.2.0-structured-knowledge`를 선택하고 PR을 작성한다. 내용은 [PR 안내](releases/v0.2.0.md)를 참고한다. 실제 PR 번호는 GitHub가 부여한다.
5. Files changed와 Actions 결과를 검토하고 승인 후 병합한다.

## 방법 B — Git (권장)

먼저 별도의 디렉터리에 clone하고 작업 브랜치를 만든다. 다음 명령은 Git Bash 등에서 실행한다.

```sh
git clone https://github.com/teamprotofelix/EQAI_Ecosystem.git
cd EQAI_Ecosystem
git switch main
git pull --ff-only
git rev-parse HEAD
git switch -c feature/v0.2.0-structured-knowledge
```

압축 해제 파일들을 clone한 레포 루트에 복사한다. `.git` 폴더를 삭제하거나 교체하지 않는다. 아래 검증 후 커밋 및 push한다.

```sh
python -m pip install -r requirements-dev.txt
python scripts/validate.py
python scripts/render_catalog.py --check
python scripts/build_graph.py --check
python -m unittest discover -s tests -v
git add -A
git diff --cached --stat
git diff --cached --check
git commit -m "Prepare EQAI Ecosystem v0.2.0 structured knowledge"
git push -u origin feature/v0.2.0-structured-knowledge
```

이후 GitHub에서 PR을 생성한다. 강제 push, main 직접 push, 변경되지 않은 파일의 불필요한 수정은 피한다. GitHub Actions는 실제 업로드 후에만 확인할 수 있다. workflow 업데이트 권한 오류가 나면 권한 있는 Git 인증 방식으로 다시 시도한다. 이 릴리스에서 사이트 배포나 실제 서비스 연동은 수행하지 않는다.
