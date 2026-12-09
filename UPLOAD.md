# Initial upload / 최초 업로드 방법

대상: https://github.com/teamprotofelix/EQAI_Ecosystem. 이 ZIP은 레포 루트에 놓을 파일들을 직접 담고 있다. 빈 레포로 확인했으며 실제 업로드는 관리자가 수행한다. ZIP 파일 자체만 올리지 않는다.

## 방법 A — GitHub 웹

1. 압축을 해제한다.
2. 대상 레포에서 파일 업로드(빈 저장소의 uploading an existing file 링크 또는 Add file → Upload files)를 연다.
3. 압축 해제된 폴더 **안의 내용**을 루트에 올린다. README.md, registry/, .github/ 등이 최상위에 있어야 한다. `.github` 등 점으로 시작하는 파일/폴더도 누락되지 않도록 확인한다. 웹 업로드로 폴더나 workflow 파일이 누락되면 방법 B를 사용한다.
4. 커밋 메시지 `Initialize EQAI Ecosystem v0.1.0`으로 main에 커밋한다.
5. Actions 탭에서 Validate ecosystem metadata 실행을 확인한다. 처음 실행 시 GitHub의 설정 또는 인증 권한에 따라 추가 조치가 필요할 수 있다.

## 방법 B — Git (권장, 빈 레포 기준)

압축을 해제한 파일이 있는 루트에서 실행한다. 이미 remote에 커밋이 생겼다면 먼저 clone하고 그 복제본에 파일을 복사하여 변경을 검토한다. 강제 push를 사용하지 않는다.

```sh
git init -b main
git add -A
git status
git commit -m "Initialize EQAI Ecosystem v0.1.0"
git remote add origin https://github.com/teamprotofelix/EQAI_Ecosystem.git
git push -u origin main
```

## 확인

Python 3.10+ 환경에서:

```sh
python -m pip install -r requirements-dev.txt
python scripts/validate.py
python scripts/render_catalog.py --check
python -m unittest discover -s tests -v
```

GitHub Actions는 실제 업로드 이후 실행되므로 본 ZIP 제작 시 GitHub CI 상태는 아직 없다. CI는 네트워크로 서비스 상태를 조회하지 않으며 패키지 설치 및 GitHub Actions 실행 환경이 필요하다. 실제 서비스 가용성이나 API 권한을 검증하지 않는다. workflow 업로드 권한이 제한되면 GitHub Desktop 또는 권한이 있는 Git 인증 방식을 사용한다.

업로드 후 관리자 검토: 헌장 채택, 비공개/공개 정책, 라이선스, 후속 PR 우선순위 결정. 이 패키지는 정적 웹사이트 배포나 운영 EQAI 변경을 포함하지 않는다.
