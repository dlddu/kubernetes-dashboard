import { test, expect } from '@playwright/test';

async function gotoFluxGitRepositories(page: PageParam) {
  await page.goto('/flux');
  await page.waitForLoadState('networkidle');
  await expect(
    page.getByTestId('flux-page').or(page.getByTestId('fluxcd-page'))
  ).toBeVisible();
}

async function findGitRepositoryCardByName(page: PageParam, name: string) {
  await expect(page.getByTestId('gitrepository-card').first()).toBeVisible();
  const cards = page.getByTestId('gitrepository-card');
  const count = await cards.count();
  for (let i = 0; i < count; i++) {
    const card = cards.nth(i);
    const nameText = await card.getByTestId('gitrepository-name').innerText();
    if (nameText === name) {
      return card;
    }
  }
  return null;
}

async function gotoFluxKustomizations(page: PageParam) {
  await page.goto('/flux');
  await page.waitForLoadState('networkidle');
  await expect(
    page.getByTestId('flux-page').or(page.getByTestId('fluxcd-page'))
  ).toBeVisible();
}

async function findKustomizationCardByName(page: PageParam, name: string) {
  await expect(page.getByTestId('kustomization-card').first()).toBeVisible();
  const cards = page.getByTestId('kustomization-card');
  const count = await cards.count();
  for (let i = 0; i < count; i++) {
    const card = cards.nth(i);
    const nameText = await card.getByTestId('kustomization-name').innerText();
    if (nameText === name) {
      return card;
    }
  }
  return null;
}

test.describe('FluxCD Tab - GitRepository Detail - Navigation', () => {
  test('should navigate to the detail page with correct URL when a GitRepository card is clicked', async ({ page }) => {
    await gotoFluxGitRepositories(page);

    const card = await findGitRepositoryCardByName(page, 'flux-system');
    expect(card).toBeTruthy();
    if (!card) return;
    await card.click();
    await page.waitForLoadState('networkidle');

    expect(page.url()).toContain('/fluxcd/gitrepository/dashboard-test/flux-system');

    const detailPage = page.getByTestId('gitrepository-detail-page');
    await expect(detailPage).toBeVisible();

    const listPage = page.getByTestId('flux-page').or(page.getByTestId('fluxcd-page'));
    await expect(listPage).not.toBeVisible();
  });
});

test.describe('FluxCD Tab - GitRepository Detail - Back Navigation', () => {
  test('should return to the GitRepository list when the back button is clicked', async ({ page }) => {
    await gotoFluxGitRepositories(page);

    const card = await findGitRepositoryCardByName(page, 'flux-system');
    expect(card).toBeTruthy();
    if (!card) return;
    await card.click();
    await page.waitForLoadState('networkidle');

    const detailPage = page.getByTestId('gitrepository-detail-page');
    await expect(detailPage).toBeVisible();

    const backButton = detailPage.getByTestId('gitrepository-detail-back-button');
    await expect(backButton).toBeVisible();

    await backButton.click();
    await page.waitForLoadState('networkidle');

    expect(page.url()).not.toContain('/fluxcd/gitrepository/dashboard-test/flux-system');

    const listPage = page.getByTestId('flux-page').or(page.getByTestId('fluxcd-page'));
    await expect(listPage).toBeVisible();

    await expect(detailPage).not.toBeVisible();

    await expect(page.getByTestId('gitrepository-card').first()).toBeVisible();
  });
});

test.describe('FluxCD Tab - GitRepository Detail - Spec Information', () => {
  test('should display Spec fields: URL, Ref, Interval, and Suspended', async ({ page }) => {
    await gotoFluxGitRepositories(page);

    const card = await findGitRepositoryCardByName(page, 'flux-system');
    expect(card).toBeTruthy();
    if (!card) return;
    await card.click();
    await page.waitForLoadState('networkidle');

    const detailPage = page.getByTestId('gitrepository-detail-page');
    await expect(detailPage).toBeVisible();

    const specUrl = detailPage.getByTestId('gitrepository-detail-spec-url');
    await expect(specUrl).toBeVisible();
    await expect(specUrl).toContainText('github.com/dlddu/kubernetes-dashboard');

    const specRef = detailPage.getByTestId('gitrepository-detail-spec-ref');
    await expect(specRef).toBeVisible();
    await expect(specRef).toContainText('main');

    const specInterval = detailPage.getByTestId('gitrepository-detail-spec-interval');
    await expect(specInterval).toBeVisible();
    await expect(specInterval).toContainText('1m');

    const specSuspended = detailPage.getByTestId('gitrepository-detail-spec-suspended');
    await expect(specSuspended).toBeVisible();
    await expect(specSuspended).toContainText('false');
  });

  test('should display Suspended=true in Spec for a suspended GitRepository', async ({ page }) => {
    await gotoFluxGitRepositories(page);

    const card = await findGitRepositoryCardByName(page, 'infra-repo');
    expect(card).toBeTruthy();
    if (!card) return;
    await card.click();
    await page.waitForLoadState('networkidle');

    const detailPage = page.getByTestId('gitrepository-detail-page');
    await expect(detailPage).toBeVisible();

    const specSuspended = detailPage.getByTestId('gitrepository-detail-spec-suspended');
    await expect(specSuspended).toBeVisible();
    await expect(specSuspended).toContainText('true');
  });
});

test.describe('FluxCD Tab - GitRepository Detail - Status Information', () => {
  test('should display Revision in monospace font and Last Update time in the Status section', async ({ page }) => {
    await gotoFluxGitRepositories(page);

    const card = await findGitRepositoryCardByName(page, 'flux-system');
    expect(card).toBeTruthy();
    if (!card) return;
    await card.click();
    await page.waitForLoadState('networkidle');

    const detailPage = page.getByTestId('gitrepository-detail-page');
    await expect(detailPage).toBeVisible();

    const statusRevision = detailPage.getByTestId('gitrepository-detail-status-revision');
    await expect(statusRevision).toBeVisible();
    await expect(statusRevision).toContainText('main@sha1:abc123def456');

    await expect(statusRevision).toHaveClass(/mono/);

    const statusLastUpdate = detailPage.getByTestId('gitrepository-detail-status-last-update');
    await expect(statusLastUpdate).toBeVisible();
  });
});

test.describe('FluxCD Tab - GitRepository Detail - Conditions', () => {
  test('should display each Condition with Type, Status badge, Reason, and Message', async ({ page }) => {
    await gotoFluxGitRepositories(page);

    const card = await findGitRepositoryCardByName(page, 'flux-system');
    expect(card).toBeTruthy();
    if (!card) return;
    await card.click();
    await page.waitForLoadState('networkidle');

    const detailPage = page.getByTestId('gitrepository-detail-page');
    await expect(detailPage).toBeVisible();

    const conditionsSection = detailPage.getByTestId('gitrepository-detail-conditions');
    await expect(conditionsSection).toBeVisible();

    await expect(conditionsSection.getByTestId('gitrepository-detail-condition').first()).toBeVisible();
    const conditions = conditionsSection.getByTestId('gitrepository-detail-condition');
    expect(await conditions.count()).toBeGreaterThanOrEqual(1);

    const readyCondition = conditions.first();

    const conditionType = readyCondition.getByTestId('gitrepository-detail-condition-type');
    await expect(conditionType).toBeVisible();
    await expect(conditionType).toContainText('Ready');

    const conditionStatusBadge = readyCondition.getByTestId('gitrepository-detail-condition-status');
    await expect(conditionStatusBadge).toBeVisible();
    await expect(conditionStatusBadge).toContainText('True');

    const conditionReason = readyCondition.getByTestId('gitrepository-detail-condition-reason');
    await expect(conditionReason).toBeVisible();
    await expect(conditionReason).toContainText('Succeeded');

    const conditionMessage = readyCondition.getByTestId('gitrepository-detail-condition-message');
    await expect(conditionMessage).toBeVisible();
    await expect(conditionMessage).toContainText('stored artifact for revision');
  });

  test('should display Ready=False condition fields for a not-ready GitRepository', async ({ page }) => {
    await gotoFluxGitRepositories(page);

    const card = await findGitRepositoryCardByName(page, 'app-source');
    expect(card).toBeTruthy();
    if (!card) return;
    await card.click();
    await page.waitForLoadState('networkidle');

    const detailPage = page.getByTestId('gitrepository-detail-page');
    await expect(detailPage).toBeVisible();

    const conditionsSection = detailPage.getByTestId('gitrepository-detail-conditions');
    await expect(conditionsSection).toBeVisible();

    const readyCondition = conditionsSection.getByTestId('gitrepository-detail-condition').first();

    const conditionStatusBadge = readyCondition.getByTestId('gitrepository-detail-condition-status');
    await expect(conditionStatusBadge).toContainText('False');

    const conditionReason = readyCondition.getByTestId('gitrepository-detail-condition-reason');
    await expect(conditionReason).toContainText('GitOperationFailed');

    const conditionMessage = readyCondition.getByTestId('gitrepository-detail-condition-message');
    await expect(conditionMessage).toContainText('unable to clone');
  });
});

test.describe('FluxCD Tab - GitRepository Detail - Condition Border Colors', () => {
  test('should apply green left border to conditions with Status=True', async ({ page }) => {
    await gotoFluxGitRepositories(page);

    const card = await findGitRepositoryCardByName(page, 'flux-system');
    expect(card).toBeTruthy();
    if (!card) return;
    await card.click();
    await page.waitForLoadState('networkidle');

    const detailPage = page.getByTestId('gitrepository-detail-page');
    await expect(detailPage).toBeVisible();

    const conditionsSection = detailPage.getByTestId('gitrepository-detail-conditions');
    const readyCondition = conditionsSection.getByTestId('gitrepository-detail-condition').first();

    await expect(readyCondition).toHaveClass(/green/);
  });

  test('should apply red left border to conditions with Status=False', async ({ page }) => {
    await gotoFluxGitRepositories(page);

    const card = await findGitRepositoryCardByName(page, 'app-source');
    expect(card).toBeTruthy();
    if (!card) return;
    await card.click();
    await page.waitForLoadState('networkidle');

    const detailPage = page.getByTestId('gitrepository-detail-page');
    await expect(detailPage).toBeVisible();

    const conditionsSection = detailPage.getByTestId('gitrepository-detail-conditions');
    const notReadyCondition = conditionsSection.getByTestId('gitrepository-detail-condition').first();

    await expect(notReadyCondition).toHaveClass(/red/);
  });
});

test.describe('FluxCD Tab - GitRepository Detail - Error State', () => {
  test('should display ErrorRetry with retry button when the GitRepository detail API returns an error', async ({ page }) => {
    let detailCallCount = 0;
    // mock-exception: ERR — GitRepository 상세 조회 첫 호출을 500으로 실패시켜 ErrorRetry UI·재시도를 검증(재시도는 continue로 실 fixture flux-system 통과). 실클러스터가 요청 시점에 500을 내도록 만들 수 없음.
    await page.route('**/api/fluxcd/gitrepositories/dashboard-test/flux-system', async route => {
      detailCallCount += 1;
      if (detailCallCount === 1) {
        await route.fulfill({
          status: 500,
          contentType: 'application/json',
          body: JSON.stringify({ error: 'Internal Server Error' }),
        });
      } else {
        await route.continue();
      }
    });

    await page.goto('/fluxcd/gitrepository/dashboard-test/flux-system');
    await page.waitForLoadState('networkidle');

    const detailPage = page.getByTestId('gitrepository-detail-page');
    await expect(detailPage).toBeVisible();

    const errorRetry = detailPage.getByTestId('error-retry');
    await expect(errorRetry).toBeVisible();
    await expect(errorRetry).toHaveAttribute('role', 'alert');

    const retryButton = errorRetry.getByRole('button', { name: /retry/i });
    await expect(retryButton).toBeVisible();
    await expect(retryButton).toBeEnabled();

    const statusRevision = detailPage.getByTestId('gitrepository-detail-status-revision');
    await expect(statusRevision).not.toBeVisible();

    await retryButton.click();
    await page.waitForLoadState('networkidle');

    await expect(statusRevision).toBeVisible();

    await expect(errorRetry).not.toBeVisible();
  });
});

test.describe('FluxCD Tab - GitRepository Detail - Deep Linking', () => {
  test('should render gitrepository-detail-page when navigating directly to /fluxcd/gitrepository/{namespace}/{name}', async ({ page }) => {
    await page.goto('/fluxcd/gitrepository/dashboard-test/flux-system');
    await page.waitForLoadState('networkidle');

    const detailPage = page.getByTestId('gitrepository-detail-page');
    await expect(detailPage).toBeVisible();

    const statusRevision = detailPage.getByTestId('gitrepository-detail-status-revision');
    await expect(statusRevision).toBeVisible();
    await expect(statusRevision).toContainText('main@sha1:abc123def456');
  });

  test('should navigate back to the list when back button is clicked from a deep-linked detail page', async ({ page }) => {
    await page.goto('/fluxcd/gitrepository/dashboard-test/flux-system');
    await page.waitForLoadState('networkidle');

    const detailPage = page.getByTestId('gitrepository-detail-page');
    await expect(detailPage).toBeVisible();

    const backButton = detailPage.getByTestId('gitrepository-detail-back-button');
    await backButton.click();
    await page.waitForLoadState('networkidle');

    expect(page.url()).not.toContain('/fluxcd/gitrepository/dashboard-test/flux-system');

    const listPage = page.getByTestId('flux-page').or(page.getByTestId('fluxcd-page'));
    await expect(listPage).toBeVisible();
  });
});

test.describe('FluxCD API - GET /api/fluxcd/gitrepositories/{namespace}/{name}', () => {
  test('should return 200 with full GitRepository detail for an existing resource', async ({ request }) => {
    const response = await request.get('/api/fluxcd/gitrepositories/dashboard-test/flux-system');

    expect(response.ok()).toBeTruthy();
    expect(response.status()).toBe(200);
    expect(response.headers()['content-type']).toContain('application/json');

    const body = await response.json();
    expect(body.name).toBe('flux-system');
    expect(body.namespace).toBe('dashboard-test');

    expect(body.spec).toBeDefined();
    expect(body.spec.url).toBe('https://github.com/dlddu/kubernetes-dashboard');
    expect(body.spec.interval).toBe('1m');
    expect(body.spec.ref).toBeDefined();
    expect(body.spec.ref.branch).toBe('main');

    expect(body.status).toBeDefined();
    expect(body.status.artifact).toBeDefined();
    expect(body.status.artifact.revision).toBe('main@sha1:abc123def456');

    expect(Array.isArray(body.status.conditions)).toBeTruthy();
    expect(body.status.conditions.length).toBeGreaterThanOrEqual(1);

    const readyCondition = body.status.conditions.find(
      (c: { type: string }) => c.type === 'Ready'
    );
    expect(readyCondition).toBeDefined();
    expect(readyCondition.status).toBe('True');
    expect(readyCondition.reason).toBe('Succeeded');
  });

  test('should return 404 when the requested GitRepository does not exist', async ({ request }) => {
    const response = await request.get('/api/fluxcd/gitrepositories/dashboard-test/non-existent-resource');

    expect(response.status()).toBe(404);
    expect(response.headers()['content-type']).toContain('application/json');

    const body = await response.json();
    expect(body).toHaveProperty('error');
  });
});

test.describe('FluxCD Tab - Kustomization Detail - Navigation', () => {
  // No API mocking — tests use real cluster data from test/fixtures/ YAML resources.

  test('should navigate to the detail page with correct URL when a Kustomization card is clicked', async ({ page }) => {

    await gotoFluxKustomizations(page);

    const card = await findKustomizationCardByName(page, 'app-ready');
    expect(card).toBeTruthy();
    if (!card) return;
    await card.click();
    await page.waitForLoadState('networkidle');

    expect(page.url()).toContain('/fluxcd/kustomization/dashboard-test/app-ready');

    const detailPage = page.getByTestId('kustomization-detail-page');
    await expect(detailPage).toBeVisible();

    const listPage = page.getByTestId('flux-page').or(page.getByTestId('fluxcd-page'));
    await expect(listPage).not.toBeVisible();
  });
});

test.describe('FluxCD Tab - Kustomization Detail - Back Navigation', () => {
  // No API mocking — tests use real cluster data from test/fixtures/ YAML resources.

  test('should return to the Kustomization list when the back button is clicked', async ({ page }) => {

    await gotoFluxKustomizations(page);

    const card = await findKustomizationCardByName(page, 'app-ready');
    expect(card).toBeTruthy();
    if (!card) return;
    await card.click();
    await page.waitForLoadState('networkidle');

    const detailPage = page.getByTestId('kustomization-detail-page');
    await expect(detailPage).toBeVisible();

    const backButton = detailPage.getByTestId('kustomization-detail-back-button');
    await expect(backButton).toBeVisible();

    await backButton.click();
    await page.waitForLoadState('networkidle');

    expect(page.url()).not.toContain('/fluxcd/kustomization/dashboard-test/app-ready');

    const listPage = page.getByTestId('flux-page').or(page.getByTestId('fluxcd-page'));
    await expect(listPage).toBeVisible();

    await expect(detailPage).not.toBeVisible();

    await expect(page.getByTestId('kustomization-card').first()).toBeVisible();
  });
});

test.describe('FluxCD Tab - Kustomization Detail - Spec Information', () => {
  // No API mocking — tests use real cluster data from test/fixtures/ YAML resources.

  test('should display Spec fields: Source, Path, Interval, Prune, Suspended, and DependsOn', async ({ page }) => {

    await gotoFluxKustomizations(page);

    const card = await findKustomizationCardByName(page, 'app-ready');
    expect(card).toBeTruthy();
    if (!card) return;
    await card.click();
    await page.waitForLoadState('networkidle');

    const detailPage = page.getByTestId('kustomization-detail-page');
    await expect(detailPage).toBeVisible();

    const specSource = detailPage.getByTestId('kustomization-detail-spec-source');
    await expect(specSource).toBeVisible();
    await expect(specSource).toContainText('flux-system');

    const specPath = detailPage.getByTestId('kustomization-detail-spec-path');
    await expect(specPath).toBeVisible();
    await expect(specPath).toContainText('./deploy');

    const specInterval = detailPage.getByTestId('kustomization-detail-spec-interval');
    await expect(specInterval).toBeVisible();
    await expect(specInterval).toContainText('5m');

    const specPrune = detailPage.getByTestId('kustomization-detail-spec-prune');
    await expect(specPrune).toBeVisible();
    await expect(specPrune).toContainText('true');

    const specSuspended = detailPage.getByTestId('kustomization-detail-spec-suspended');
    await expect(specSuspended).toBeVisible();
    await expect(specSuspended).toContainText('false');

    const specDependsOn = detailPage.getByTestId('kustomization-detail-spec-depends-on');
    await expect(specDependsOn).toBeVisible();
  });

  test('should display Suspended=true in Spec for a suspended Kustomization', async ({ page }) => {

    await gotoFluxKustomizations(page);

    const card = await findKustomizationCardByName(page, 'app-suspended');
    expect(card).toBeTruthy();
    if (!card) return;
    await card.click();
    await page.waitForLoadState('networkidle');

    const detailPage = page.getByTestId('kustomization-detail-page');
    await expect(detailPage).toBeVisible();

    const specSuspended = detailPage.getByTestId('kustomization-detail-spec-suspended');
    await expect(specSuspended).toBeVisible();
    await expect(specSuspended).toContainText('true');
  });
});

test.describe('FluxCD Tab - Kustomization Detail - Status Information', () => {
  // No API mocking — tests use real cluster data from test/fixtures/ YAML resources.

  test('should display Revision in monospace font and Last Applied time in the Status section', async ({ page }) => {

    await gotoFluxKustomizations(page);

    const card = await findKustomizationCardByName(page, 'app-ready');
    expect(card).toBeTruthy();
    if (!card) return;
    await card.click();
    await page.waitForLoadState('networkidle');

    const detailPage = page.getByTestId('kustomization-detail-page');
    await expect(detailPage).toBeVisible();

    const statusRevision = detailPage.getByTestId('kustomization-detail-status-revision');
    await expect(statusRevision).toBeVisible();
    await expect(statusRevision).toContainText('main@sha1:abc123def456');

    await expect(statusRevision).toHaveClass(/mono/);

    const statusLastApplied = detailPage.getByTestId('kustomization-detail-status-last-applied');
    await expect(statusLastApplied).toBeVisible();
  });
});

test.describe('FluxCD Tab - Kustomization Detail - Conditions', () => {
  // No API mocking — tests use real cluster data from test/fixtures/ YAML resources.

  test('should display each Condition with Type, Status badge, Reason, and Message', async ({ page }) => {

    await gotoFluxKustomizations(page);

    const card = await findKustomizationCardByName(page, 'app-ready');
    expect(card).toBeTruthy();
    if (!card) return;
    await card.click();
    await page.waitForLoadState('networkidle');

    const detailPage = page.getByTestId('kustomization-detail-page');
    await expect(detailPage).toBeVisible();

    const conditionsSection = detailPage.getByTestId('kustomization-detail-conditions');
    await expect(conditionsSection).toBeVisible();

    await expect(conditionsSection.getByTestId('kustomization-detail-condition').first()).toBeVisible();
    const conditions = conditionsSection.getByTestId('kustomization-detail-condition');
    expect(await conditions.count()).toBeGreaterThanOrEqual(1);

    const readyCondition = conditions.first();

    const conditionType = readyCondition.getByTestId('kustomization-detail-condition-type');
    await expect(conditionType).toBeVisible();
    await expect(conditionType).toContainText('Ready');

    const conditionStatusBadge = readyCondition.getByTestId('kustomization-detail-condition-status');
    await expect(conditionStatusBadge).toBeVisible();
    await expect(conditionStatusBadge).toContainText('True');

    const conditionReason = readyCondition.getByTestId('kustomization-detail-condition-reason');
    await expect(conditionReason).toBeVisible();
    await expect(conditionReason).toContainText('ReconciliationSucceeded');

    const conditionMessage = readyCondition.getByTestId('kustomization-detail-condition-message');
    await expect(conditionMessage).toBeVisible();
    await expect(conditionMessage).toContainText('Applied revision: main@sha1:abc123def456');
  });

  test('should display Ready=False condition fields for a not-ready Kustomization', async ({ page }) => {

    await gotoFluxKustomizations(page);

    const card = await findKustomizationCardByName(page, 'app-not-ready');
    expect(card).toBeTruthy();
    if (!card) return;
    await card.click();
    await page.waitForLoadState('networkidle');

    const detailPage = page.getByTestId('kustomization-detail-page');
    await expect(detailPage).toBeVisible();

    const conditionsSection = detailPage.getByTestId('kustomization-detail-conditions');
    await expect(conditionsSection).toBeVisible();

    const readyCondition = conditionsSection.getByTestId('kustomization-detail-condition').first();

    const conditionStatusBadge = readyCondition.getByTestId('kustomization-detail-condition-status');
    await expect(conditionStatusBadge).toContainText('False');

    const conditionReason = readyCondition.getByTestId('kustomization-detail-condition-reason');
    await expect(conditionReason).toContainText('ArtifactFailed');

    const conditionMessage = readyCondition.getByTestId('kustomization-detail-condition-message');
    await expect(conditionMessage).toContainText('Source artifact not found');
  });
});

test.describe('FluxCD Tab - Kustomization Detail - Condition Border Colors', () => {
  // No API mocking — tests use real cluster data from test/fixtures/ YAML resources.

  test('should apply green left border to conditions with Status=True', async ({ page }) => {

    await gotoFluxKustomizations(page);

    const card = await findKustomizationCardByName(page, 'app-ready');
    expect(card).toBeTruthy();
    if (!card) return;
    await card.click();
    await page.waitForLoadState('networkidle');

    const detailPage = page.getByTestId('kustomization-detail-page');
    await expect(detailPage).toBeVisible();

    const conditionsSection = detailPage.getByTestId('kustomization-detail-conditions');
    const readyCondition = conditionsSection.getByTestId('kustomization-detail-condition').first();

    await expect(readyCondition).toHaveClass(/green/);
  });

  test('should apply red left border to conditions with Status=False', async ({ page }) => {

    await gotoFluxKustomizations(page);

    const card = await findKustomizationCardByName(page, 'app-not-ready');
    expect(card).toBeTruthy();
    if (!card) return;
    await card.click();
    await page.waitForLoadState('networkidle');

    const detailPage = page.getByTestId('kustomization-detail-page');
    await expect(detailPage).toBeVisible();

    const conditionsSection = detailPage.getByTestId('kustomization-detail-conditions');
    const notReadyCondition = conditionsSection.getByTestId('kustomization-detail-condition').first();

    await expect(notReadyCondition).toHaveClass(/red/);
  });
});

test.describe('FluxCD Tab - Kustomization Detail - Error State', () => {
  test('should display ErrorRetry with retry button when the Kustomization detail API returns an error', async ({ page }) => {

    let detailCallCount = 0;
    // mock-exception: ERR — Kustomization 상세 조회 첫 호출을 500으로 실패시켜 ErrorRetry UI·재시도를 검증(재시도는 continue로 실 fixture app-ready 통과). 실클러스터가 요청 시점에 500을 내도록 만들 수 없음.
    await page.route('**/api/fluxcd/kustomizations/dashboard-test/app-ready**', async route => {
      detailCallCount += 1;
      if (detailCallCount === 1) {
        await route.fulfill({
          status: 500,
          contentType: 'application/json',
          body: JSON.stringify({ error: 'Internal Server Error' }),
        });
      } else {
        await route.continue();
      }
    });

    await page.goto('/fluxcd/kustomization/dashboard-test/app-ready');
    await page.waitForLoadState('networkidle');

    const detailPage = page.getByTestId('kustomization-detail-page');
    await expect(detailPage).toBeVisible();

    const errorRetry = detailPage.getByTestId('error-retry');
    await expect(errorRetry).toBeVisible();
    await expect(errorRetry).toHaveAttribute('role', 'alert');

    const retryButton = errorRetry.getByRole('button', { name: /retry/i });
    await expect(retryButton).toBeVisible();
    await expect(retryButton).toBeEnabled();

    const statusRevision = detailPage.getByTestId('kustomization-detail-status-revision');
    await expect(statusRevision).not.toBeVisible();

    await retryButton.click();
    await page.waitForLoadState('networkidle');

    await expect(statusRevision).toBeVisible();

    await expect(errorRetry).not.toBeVisible();
  });
});

test.describe('FluxCD Tab - Kustomization Detail - Deep Linking', () => {
  // No API mocking — tests use real cluster data from test/fixtures/ YAML resources.

  test('should render kustomization-detail-page when navigating directly to /fluxcd/kustomization/{namespace}/{name}', async ({ page }) => {

    await page.goto('/fluxcd/kustomization/dashboard-test/app-ready');
    await page.waitForLoadState('networkidle');

    const detailPage = page.getByTestId('kustomization-detail-page');
    await expect(detailPage).toBeVisible();

    const statusRevision = detailPage.getByTestId('kustomization-detail-status-revision');
    await expect(statusRevision).toBeVisible();
    await expect(statusRevision).toContainText('main@sha1:abc123def456');
  });

  test('should navigate back to the list when back button is clicked from a deep-linked detail page', async ({ page }) => {

    await page.goto('/fluxcd/kustomization/dashboard-test/app-ready');
    await page.waitForLoadState('networkidle');

    const detailPage = page.getByTestId('kustomization-detail-page');
    await expect(detailPage).toBeVisible();

    const backButton = detailPage.getByTestId('kustomization-detail-back-button');
    await backButton.click();
    await page.waitForLoadState('networkidle');

    expect(page.url()).not.toContain('/fluxcd/kustomization/dashboard-test/app-ready');

    const listPage = page.getByTestId('flux-page').or(page.getByTestId('fluxcd-page'));
    await expect(listPage).toBeVisible();
  });
});

test.describe('FluxCD API - GET /api/fluxcd/kustomizations/{namespace}/{name}', () => {
  test('should return 200 with full Kustomization detail for an existing resource', async ({ request }) => {

    const response = await request.get('/api/fluxcd/kustomizations/dashboard-test/app-ready');

    expect(response.ok()).toBeTruthy();
    expect(response.status()).toBe(200);

    expect(response.headers()['content-type']).toContain('application/json');

    const body = await response.json();
    expect(body.name).toBe('app-ready');
    expect(body.namespace).toBe('dashboard-test');

    expect(body.spec).toBeDefined();
    expect(body.spec.interval).toBe('5m');
    expect(body.spec.path).toBe('./deploy');
    expect(body.spec.prune).toBe(true);
    expect(body.spec.sourceRef).toBeDefined();
    expect(body.spec.sourceRef.name).toBe('flux-system');

    expect(body.status).toBeDefined();
    expect(body.status.lastAppliedRevision).toBe('main@sha1:abc123def456');

    expect(Array.isArray(body.status.conditions)).toBeTruthy();
    expect(body.status.conditions.length).toBeGreaterThanOrEqual(1);

    const readyCondition = body.status.conditions.find(
      (c: { type: string }) => c.type === 'Ready'
    );
    expect(readyCondition).toBeDefined();
    expect(readyCondition.status).toBe('True');
    expect(readyCondition.reason).toBe('ReconciliationSucceeded');
  });

  test('should return 404 when the requested Kustomization does not exist', async ({ request }) => {

    const response = await request.get('/api/fluxcd/kustomizations/dashboard-test/non-existent-resource');

    expect(response.status()).toBe(404);

    expect(response.headers()['content-type']).toContain('application/json');

    const body = await response.json();
    expect(body).toHaveProperty('error');
  });
});
