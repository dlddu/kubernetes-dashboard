# 2026-12-17 — FluxCD 상세·저장소·재조정 spec 묶음 (세 번째 패스)

reconciler 작업 `rct_20261217-0001`. 범위: `e2e/fluxcd-detail.spec.ts`·`e2e/fluxcd-gitrepositories.spec.ts`·`e2e/fluxcd-reconcile.spec.ts`. 판정 전 줄머리 주석 398줄 중 17줄을 유지하고 381줄을 제거했다. 코드는 건드리지 않았다(주석·빈 줄만 삭제). `mock-exception:` 줄은 기계가 읽는 주석이라 손대지 않았다.

## 제거 목록

| 유형 | 대상 | 비고 |
|---|---|---|
| 장식·구분선 | `// ---…`·`// ===…` 구분선과 `// Group N: …` 구획 이름 | 장식이다 |
| 테스트 관례 | `// Arrange: …`·`// Act: …`·`// Assert: …`·`// Arrange` 줄 | 다음 줄이 이미 말한다 |
| 테스트 관례 | `// Tests that …`·`// Tests the …` 서술과 그 이어지는 줄 | 테스트 이름이 말한다 |
| 저장소 문서·fixture 재진술 | `// Fixture: …`·`// Fixture values (…)`·`// Fixture condition (…)`·`// sourceRef: …`·`// path: …`·`// interval: …`·`// prune: …`·`// suspend: …`·`// dependsOn: …`·`// type: Ready …`·`// message: "…"`·`// status:`·`// reason:` | fixture는 `test/fixtures/`가, 기대값은 단언이 말한다 |
| 작업 흔적 | `// Verifies: FX1/FX3/FX6 (docs/product/prd-fluxcd.md) — sole dedicated e2e spec for this AC.` | AC 축 시절 표기다 — 어떤 게이트도 파싱하지 않고, 매핑의 SSOT는 테스트 문서의 `자동화:` 필드다 |
| 작업 흔적·틀린 주석 | `// DLD-746: … (all skipped)`·`// DLD-748: … (all skipped)`·`// TODO: Activate when DLD-746/748 is implemented.`·`// Activation: Remove test.describe.skip() when …` | 이 두 파일에는 `test.describe.skip()`가 없다 — describe는 이미 활성 상태라 주석이 틀렸다 |
| 헬퍼 설명 | `gitrepositories`의 `getCurrentCIBranch` 위 JSDoc(원본 12줄)·`gotoFluxGitRepositories`·`findGitRepositoryCardByName` JSDoc·`catch`의 `// Ignore and fall through` | 함수 이름과 본문이 말한다 |
| spec 머리 JSDoc 블록 | `gitrepositories` 머리의 spec 범위·fixture 목록 블록 전체 | spec 범위와 fixture는 테스트 이름과 `test/fixtures/`가 말한다 |
| 코드 재진술 | `// Find the flux-system card (Ready=True, complete fixture data)`·`// Fixtures: flux-system (Ready), app-source (Not Ready), infra-repo (Suspended).` | 다음 줄이 이미 말한다 |

## 유지 목록

| 파일 | 유지한 주석 | 필요 사유 |
|---|---|---|
| `e2e/fluxcd-gitrepositories.spec.ts` | `getCurrentCIBranch` 위 JSDoc 3줄(GitHub Actions 환경 변수 계약) — 원본 12줄에서 필요한 계약만 남기고 줄였다 | GitHub Actions가 `pull_request`에서 `GITHUB_HEAD_REF`를, `push`·`workflow_dispatch`에서 `GITHUB_REF_NAME`을 세운다는 사실은 코드에 드러나지 않는다 — 이 순서를 흐리게 보면 브랜치 목록 검증이 '테스트를 실행한 브랜치'와 어긋나 가짜로 통과한다 |
| `e2e/fluxcd-gitrepositories.spec.ts` | `// No API mocking — tests use real cluster data from test/fixtures/ YAML resources.` | 이 테스트는 `test/fixtures/` YAML이 kind 클러스터에 실제 적용된 상태를 전제한다 — mocking으로 바꾸면 fixture 불변식이 깨진다 |
| `e2e/fluxcd-gitrepositories.spec.ts` | `catch` 안의 `// git이 없거나 저장소가 아니면 브랜치 이름을 못 얻는다 — 이때는 'main'으로 간다.` | catch가 조용히 'main'으로 떨어지는 이유를 말하지 않으면 브랜치 해석 실패를 정상으로 읽는다 |
| `e2e/fluxcd-detail.spec.ts` | `// No API mocking — tests use real cluster data from test/fixtures/ YAML resources.` 7줄 | 같은 사유를 공유하는 묶음 — 7개 Kustomization 상세 테스트가 모두 실제 fixture 데이터에 의존한다 |
| `e2e/fluxcd-reconcile.spec.ts` | `// 인터셉트가 아닌 관측만으로 상세 재조회 횟수를 센다(정책: 순수 pass-through 라우트 금지).`·`// reconcile 요청은 라우트 없이 실 backend로 나가 전용 픽스처 git-repo-mut를 실제로 reconcile한다.` 2줄 | 이 테스트는 실 backend에 실제 reconcile을 건다 — '순수 pass-through 라우트 금지' 정책 위에서 관측으로만 재조회 횟수를 세는 이유를 모르면, 누군가 모킹을 넣어 '상세가 다시 조회됐나' 검증을 조용히 무효화할 수 있다 |
| `e2e/fluxcd-reconcile.spec.ts` | `// No API mocking for button visibility — tests use real cluster data from test/fixtures/ YAML resources.` | 〃 — 실제 fixture 데이터 의존 |
| `e2e/fluxcd-reconcile.spec.ts` | `// 인터셉트가 아닌 관측만으로 …`·`// reconcile 요청은 라우트 없이 실 backend로 나가 전용 픽스처 kust-mut-reconcile를 실제로 reconcile한다.` 2줄 | 〃 — 실 backend 호출이라 재실행하면 fixture 상태가 바뀐다 |

## 범위 밖(후속)

- 원장 미판정 L 225행과 E 표면 44개 행: 다음 패스가 가져간다.
- `.github/workflows/ci.yaml`(28줄)·`.github/workflows/e2e.yaml`(7줄): 워크플로 파일 — 이번 세션의 GitHub App 토큰 스코프(`contents=write, metadata=read, pull_requests=write`)에 `workflows` 권한이 없어 이번 PR로 고칠 수 없다. 저장소 소유자가 CI에 원장 게이트 단계를 넣어야 한다.
- 열린 PR `#218`(`e2e/argo-submit.spec.ts`·`e2e/workloads-restart-confirm.spec.ts`·`test/fixtures/apply-all.sh`·`test/fixtures/mock-policy-mutation-fixtures.yaml`)·`#220`(`e2e/pods-namespace-scope.spec.ts`)와 겹치는 파일은 이번 범위에서 뺐다.
