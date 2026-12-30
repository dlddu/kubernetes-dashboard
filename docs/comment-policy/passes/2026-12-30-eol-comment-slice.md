# 2026-12-30 — 줄 끝·줄 중간 주석(E) 표면 판정 (네 번째 패스)

reconciler 작업 `rct_20261229-0001`. 범위: 원장 E 표면의 미판정 43행(44행 중 `test/fixtures/apply-all.sh` 1행은 열린 PR #218과 파일이 겹쳐 제외). 판정 전 줄 끝·줄 중간 주석 92줄 중 36줄을 유지하고 56줄을 제거했다. 코드는 건드리지 않았다(주석만 삭제).

## 제거 목록

| 유형 | 대상 | 비고 |
|---|---|---|
| 코드 재진술 | `// Contains at least one digit`·`// Contains "pod" text`·`// Can be 0 or more`·`// Should contain asterisks or similar masking`·`// Should not contain masking`·`// Should contain masking characters`·`// Should have newlines for formatting`·`// Should have padding`·`// Rounded from 125.5`·`// only step-1 is open`·`// close step-1`·`// add`·`// remove`·`// Ready`·`// JSON structure characters` | 단언과 regex가 이미 말한다 |
| 테스트 관례 | `// Never resolves`·`// never resolves` | `new Promise(() => {})` 관용구 자체가 말한다 |
| fixture·기대값 재진술 | `// app.properties, nginx.conf`·`// test-config and app-settings`·`// username, password, api-key, config.yaml`·`// test-secret and tls-secret`·`// Only app-settings should be expanded`·`// Only tls-secret should be expanded`·`// "All Namespaces" + at least one real namespace`·`// Number followed by time unit`·`// Contains at least one digit for count` | fixture는 `test/fixtures/`가, 기대값은 단언이 말한다 |
| 색·상태 이름 재진술 | `DeploymentCard.tsx`의 `// Critical - no replicas ready`·// Warning - partial readiness`·`// Success - all ready`, `UsageBar.tsx`의 `// High usage - red/danger`·`// Medium usage - yellow/warning`·`// Low usage - green/success` | 분기 조건과 색 이름이 이미 말한다 |
| 밀리초·날짜 변환 재진술 | `PollingIndicator.test.tsx`의 `// 15 seconds ago`·`// 2 minutes ago`·`// 5 seconds ago`·`// 6 seconds ago`·`// 1 minute ago`·`// 1 hour ago`·`// Jan 15, 2024 14:30:45`, `DebugDetailView.test.tsx`의 `// 2024-01-01 00:00:00 UTC` | 밀리초 값과 생성자 인자가 말하고, 같은 날짜는 단언에도 적혀 있다 |
| 필드 이름 재진술 | `test/backend_helper.go`의 `// Path to kubeconfig file`, `test/backend_helper_test.go`의 `// Use random free port` | 필드 이름과 `BackendConfig`의 필드 설명이 말한다 |
| 장식 | `scripts/kind-cluster.sh`·`test/scaffolding_test.sh`의 `# No Color` | ANSI 리셋 `\033[0m`과 변수명 `NC`가 말한다 |

## 유지 목록

| 파일 | 유지한 주석 | 필요 사유 |
|---|---|---|
| `e2e/bottom-tab-bar.spec.ts`·`e2e/namespace-favorites.spec.ts`·`e2e/namespace-filter.spec.ts` | `// iPhone SE dimensions`·`// iPhone SE` 3줄 | 375×667은 iPhone SE 뷰포트 규격이라 검증된 기준 화면이다 — 다른 기기 규격으로 바꾸면 검증하지 않은 화면에서 통과한다 |
| `e2e/bottom-tab-bar.spec.ts`·`e2e/nodes-data-states.spec.ts` | `// iOS minimum touch target`·`// Minimum touch target` 2줄 | 44px는 iOS 최소 터치 타깃 규격이다 — 더 작게 낮추면 터치 접근성 기준을 어긴다 |
| `e2e/nodes-tab.spec.ts`·`e2e/pods.spec.ts` | `// Kubernetes naming convention` 2줄 | `^[a-z0-9-]+$`는 Kubernetes 리소스 이름 규칙이다 — 더 느슨하게 고치면 검증 대상이 달라진다 |
| `frontend/src/api/debugFetch.test.ts` | `// "null" as string` | 응답 본문이 문자열 `"null"`이라 크기가 4다 — 본문을 실제 `null`로 바꾸면 크기 단언과 어긋난다 |
| `frontend/src/components/ArgoTab.test.tsx` | `// workflow runs fetch` | 세 번째 mock이 워크플로 실행 목록 요청의 답이다 — `mockResolvedValueOnce` 순서가 바뀌면 조용히 다른 요청에 붙는다 |
| `frontend/src/components/ArgoTab.test.tsx` | `// re-fetch on back` | 네 번째 mock이 뒤로 가기 후 재조회의 답이다 — 이 mock을 지우면 재조회가 빠진 상태로 통과한다 |
| `frontend/src/components/FluxCDTab.test.tsx` | `// 1 ready kustomization (infra excluded — suspended)`·`// 1 suspended kustomization` 2줄 | fixture의 infra는 ready이면서 suspended다 — Ready 카드는 infra를 빼서 1이고 Suspended 카드도 1이라 두 카드의 값이 같아 어느 카드인지 고정해야 한다 |
| `frontend/src/components/KustomizationDetailPage.tsx` | `// re-fetch after reconcile`·`// re-fetch after toggle` 2줄 | 재조정·토글 뒤의 `load()`는 갱신된 상태를 다시 읽는 재조회다 — 지우면 화면이 이전 상태로 남는다 |
| `frontend/src/components/NodeCard.test.tsx` | `// Should not happen in real data, but test robustness` | `podCount`가 소수인 값은 실 데이터에 없는 경계값이다 — 이 테스트가 실 데이터가 아니라 경계값만 보는 이유 |
| `frontend/src/components/NodeQuickView.test.tsx` | `// CPU and Memory` | 진행 막대 2개는 CPU와 메모리다 — 다른 막대를 넣으면 `2` 단언이 조용히 다른 대상을 세게 된다 |
| `frontend/src/components/PodsTab.test.tsx` | `// restarts` | `12`는 재시작 횟수다 — 같은 화면의 다른 숫자와 구분하지 않으면 `getByText`가 엉뚱한 요소를 잡는다 |
| `frontend/src/components/UnhealthyPodPreview.test.tsx` | `// More than 3, but should only show 3` | `unhealthyPods`는 5개지만 화면엔 3개만 보여야 한다 — 상위 3개 제한이 사라지면 단언이 조용히 통과한다 |
| `frontend/src/contexts/DebugContext.tsx` | `/* quota exceeded */` | `catch`가 삼키는 유일한 실패는 localStorage 용량 초과다 — 이유를 모르면 이 `catch`를 지워 다른 예외까지 삼킨다 |
| `handlers/argo_client_test.go`·`handlers/fluxcd_client_test.go` | `// holds *versioned.Clientset or nil` 2줄 | `results` 원소는 `*versioned.Clientset` 또는 `nil`이다 — 클라이언트가 아직 없을 때 `nil`이 담긴다 |
| `handlers/argo_client_test.go`·`handlers/fluxcd_client_test.go` | `// wait for the signal so all goroutines start at once`·`// release all goroutines at the same time` 4줄 | `start` 채널은 50개 고루틴을 동시에 깨우는 장치다 — 없애면 동시 호출 경합이 사라져 이 테스트가 아무것도 검증하지 않는다 |
| `handlers/argo_workflow_detail_handler_test.go` | `// empty nodes list is valid for a not-yet-started workflow` | 워크플로가 아직 시작되지 않았으면 노드 목록이 비어 있는 것이 정상이다 — 이 상태를 오류로 보면 시작 지연이 오탐으로 실패한다 |
| `handlers/overview_test.go` | `// 2000m / 4000m = 50%`·`// 4Gi / 8Gi = 50%` 2줄 | fixture의 CPU 2000m/4000m과 메모리 4Gi/8Gi가 50%를 만든다 — 기대값의 계산 근거 |
| `handlers/overview_test.go` | `// 500% — should be clamped to 100` | 500%는 100%로 잘려야 한다 — 상한 동작을 확인하는 값이다 |
| `handlers/pod_debug_test.go` | `// name already in tracker` | 이 객체는 이미 트래커에 있어 이름이 따로 필요 없다 — `accessor`를 버리는 이유이며 이 줄과 `err` 분기를 지우면 접근성 검사가 사라진다 |
| `handlers/pod_exec.go` | `// Allow same-origin and dev proxy connections` | 개발 프록시가 같은 오리진으로 접속하기 위해 CORS를 항상 허용한다 — 오리진을 제한하면 개발 프록시의 WebSocket 연결이 막힌다 |
| `handlers/pods_test.go` | `// signal that one line was written`·`// wait until the test unlocks us`·`// unblock the fake stream writer goroutine` 3줄 | 파이프 동기화 프로토콜이다 — 이 신호와 대기를 빼면 스트림 취소 시점이 달라져 이 테스트가 검증하지 않는다 |
| `playwright.config.ts` | `// Sequential execution for E2E tests` | E2E가 같은 클러스터 상태를 공유하므로 병렬 실행하지 않는다 — 병렬로 켜면 테스트끼리 상태를 바꾸어 서로를 깨뜨린다 |
| `test/backend_helper.go` | `// Port to listen on (0 for random free port)` | Port 0은 임의의 빈 포트를 뜻한다 — 이 규칙을 모르면 0을 그대로 listen한다 |

## 범위 밖(후속)

- 원장 미판정 L 225행(11,095줄): E 표면과 다른 표라 다음 패스가 가져간다.
- E 표면 `test/fixtures/apply-all.sh` 1행(1줄): 열린 PR #218과 파일이 겹쳐 이번 범위에서 뺐다.
- `.github/workflows/ci.yaml`(28줄)·`.github/workflows/e2e.yaml`(7줄) 원장 행과 게이트를 CI 워크플로에 물리는 단계: 워크플로 파일이라 `workflows` 권한이 있는 세션·사람 손이 필요하다. 이번 세션의 GitHub App 토큰 스코프(`contents=write, metadata=read, pull_requests=write`)에는 `workflows` 권한이 없다.
