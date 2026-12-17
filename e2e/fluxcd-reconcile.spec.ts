import { test, expect } from '@playwright/test';

test.describe('FluxCD Tab - GitRepository Detail - Reconcile Button', () => {
  test('should display "Reconcile Now" button on the GitRepository detail page', async ({ page }) => {
    await page.goto('/fluxcd/gitrepository/dashboard-test/git-repo-mut');
    await page.waitForLoadState('networkidle');

    const detailPage = page.getByTestId('gitrepository-detail-page');
    await expect(detailPage).toBeVisible();

    const reconcileButton = detailPage.getByTestId('reconcile-button');
    await expect(reconcileButton).toBeVisible();
    await expect(reconcileButton).toBeEnabled();
    await expect(reconcileButton).toContainText(/reconcile now/i);
  });

  test('should transition to "Reconciling..." loading state with spinner and disabled button after clicking "Reconcile Now"', async ({ page }) => {
    // mock-exception: LAT — 'Reconciling…' 전이 상태 관측 위해 reconcile 응답 지연 후 continue(실 backend·전용 픽스처 git-repo-mut 통과). 실 응답은 즉시 완료돼 로딩 상태를 잡을 수 없음.
    await page.route('**/api/fluxcd/gitrepositories/dashboard-test/git-repo-mut/reconcile', async route => {
      await new Promise(resolve => setTimeout(resolve, 2000));
      await route.continue();
    });

    await page.goto('/fluxcd/gitrepository/dashboard-test/git-repo-mut');
    await page.waitForLoadState('networkidle');

    const detailPage = page.getByTestId('gitrepository-detail-page');
    await expect(detailPage).toBeVisible();

    const reconcileButton = detailPage.getByTestId('reconcile-button');
    await expect(reconcileButton).toBeEnabled();
    await reconcileButton.click();

    await expect(reconcileButton).toBeDisabled();

    const reconcileSpinner = detailPage.getByTestId('reconcile-spinner');
    await expect(reconcileSpinner).toBeVisible();

    await expect(reconcileButton).toContainText(/reconciling/i);
  });

  test('should restore button to original state and refresh detail data after a successful Reconcile', async ({ page }) => {
    // 인터셉트가 아닌 관측만으로 상세 재조회 횟수를 센다(정책: 순수 pass-through 라우트 금지).
    // reconcile 요청은 라우트 없이 실 backend로 나가 전용 픽스처 git-repo-mut를 실제로 reconcile한다.
    let detailFetchCount = 0;
    page.on('request', request => {
      if (new URL(request.url()).pathname.endsWith('/api/fluxcd/gitrepositories/dashboard-test/git-repo-mut')) {
        detailFetchCount += 1;
      }
    });

    await page.goto('/fluxcd/gitrepository/dashboard-test/git-repo-mut');
    await page.waitForLoadState('networkidle');

    const detailPage = page.getByTestId('gitrepository-detail-page');
    await expect(detailPage).toBeVisible();
    const fetchCountBeforeReconcile = detailFetchCount;

    const reconcileButton = detailPage.getByTestId('reconcile-button');
    await reconcileButton.click();

    await expect(reconcileButton).toBeEnabled({ timeout: 10000 });
    await expect(reconcileButton).toContainText(/reconcile now/i);

    const reconcileSpinner = detailPage.getByTestId('reconcile-spinner');
    await expect(reconcileSpinner).not.toBeVisible();

    expect(detailFetchCount).toBeGreaterThan(fetchCountBeforeReconcile);
  });

  test('should display an error message when the Reconcile API returns an error', async ({ page }) => {
    // mock-exception: ERR — GitRepository reconcile API 실패(500) 시 에러 메시지 UI 검증. 실클러스터가 요청 시점에 500을 내도록 만들 수 없음.
    await page.route('**/api/fluxcd/gitrepositories/dashboard-test/git-repo-mut/reconcile', async route => {
      await route.fulfill({
        status: 500,
        contentType: 'application/json',
        body: JSON.stringify({ error: 'Internal Server Error' }),
      });
    });

    await page.goto('/fluxcd/gitrepository/dashboard-test/git-repo-mut');
    await page.waitForLoadState('networkidle');

    const detailPage = page.getByTestId('gitrepository-detail-page');
    await expect(detailPage).toBeVisible();

    const reconcileButton = detailPage.getByTestId('reconcile-button');
    await reconcileButton.click();

    const reconcileError = detailPage.getByTestId('reconcile-error');
    await expect(reconcileError).toBeVisible();
    await expect(reconcileError).toHaveAttribute('role', 'alert');

    await expect(reconcileButton).toBeEnabled({ timeout: 10000 });
    await expect(reconcileButton).toContainText(/reconcile now/i);

    const reconcileSpinner = detailPage.getByTestId('reconcile-spinner');
    await expect(reconcileSpinner).not.toBeVisible();
  });
});

test.describe('FluxCD API - POST /api/fluxcd/gitrepositories/{namespace}/{name}/reconcile', () => {
  test('should return 200 and add the reconcile annotation when the GitRepository exists', async ({ request }) => {
    const response = await request.post(
      '/api/fluxcd/gitrepositories/dashboard-test/git-repo-mut/reconcile'
    );

    expect(response.ok()).toBeTruthy();
    expect(response.status()).toBe(200);
    expect(response.headers()['content-type']).toContain('application/json');

    const body = await response.json();
    expect(body).toHaveProperty('message');
    expect(body.message).toMatch(/reconcil/i);
  });

  test('should return 404 when the GitRepository resource does not exist', async ({ request }) => {
    const response = await request.post(
      '/api/fluxcd/gitrepositories/dashboard-test/non-existent-resource/reconcile'
    );

    expect(response.status()).toBe(404);
    expect(response.headers()['content-type']).toContain('application/json');

    const body = await response.json();
    expect(body).toHaveProperty('error');
  });
});

test.describe('FluxCD Tab - Kustomization Detail - Reconcile Button', () => {
  // No API mocking for button visibility — tests use real cluster data from test/fixtures/ YAML resources.

  test('should display "Reconcile Now" button on the Kustomization detail page', async ({ page }) => {

    await page.goto('/fluxcd/kustomization/dashboard-test/kust-mut-reconcile');
    await page.waitForLoadState('networkidle');

    const detailPage = page.getByTestId('kustomization-detail-page');
    await expect(detailPage).toBeVisible();

    const reconcileButton = detailPage.getByTestId('reconcile-button');
    await expect(reconcileButton).toBeVisible();
    await expect(reconcileButton).toBeEnabled();

    await expect(reconcileButton).toContainText(/reconcile now/i);
  });

  test('should transition to "Reconciling..." loading state with spinner and disabled button after clicking "Reconcile Now"', async ({ page }) => {

    // mock-exception: LAT — 'Reconciling…' 전이 상태 관측 위해 reconcile 응답 지연 후 continue(실 backend·전용 픽스처 kust-mut-reconcile 통과). 실 응답은 즉시 완료돼 로딩 상태를 잡을 수 없음.
    await page.route('**/api/fluxcd/kustomizations/dashboard-test/kust-mut-reconcile/reconcile', async route => {
      await new Promise(resolve => setTimeout(resolve, 2000));
      await route.continue();
    });

    await page.goto('/fluxcd/kustomization/dashboard-test/kust-mut-reconcile');
    await page.waitForLoadState('networkidle');

    const detailPage = page.getByTestId('kustomization-detail-page');
    await expect(detailPage).toBeVisible();

    const reconcileButton = detailPage.getByTestId('reconcile-button');
    await expect(reconcileButton).toBeEnabled();
    await reconcileButton.click();

    await expect(reconcileButton).toBeDisabled();

    const reconcileSpinner = detailPage.getByTestId('reconcile-spinner');
    await expect(reconcileSpinner).toBeVisible();

    await expect(reconcileButton).toContainText(/reconciling/i);
  });

  test('should restore button to original state and refresh detail data after a successful Reconcile', async ({ page }) => {

    // 인터셉트가 아닌 관측만으로 상세 재조회 횟수를 센다(정책: 순수 pass-through 라우트 금지).
    // reconcile 요청은 라우트 없이 실 backend로 나가 전용 픽스처 kust-mut-reconcile를 실제로 reconcile한다.
    let detailFetchCount = 0;
    page.on('request', request => {
      if (new URL(request.url()).pathname.endsWith('/api/fluxcd/kustomizations/dashboard-test/kust-mut-reconcile')) {
        detailFetchCount += 1;
      }
    });

    await page.goto('/fluxcd/kustomization/dashboard-test/kust-mut-reconcile');
    await page.waitForLoadState('networkidle');

    const detailPage = page.getByTestId('kustomization-detail-page');
    await expect(detailPage).toBeVisible();
    const fetchCountBeforeReconcile = detailFetchCount;

    const reconcileButton = detailPage.getByTestId('reconcile-button');
    await reconcileButton.click();

    await expect(reconcileButton).toBeEnabled({ timeout: 10000 });
    await expect(reconcileButton).toContainText(/reconcile now/i);

    const reconcileSpinner = detailPage.getByTestId('reconcile-spinner');
    await expect(reconcileSpinner).not.toBeVisible();

    expect(detailFetchCount).toBeGreaterThan(fetchCountBeforeReconcile);
  });

  test('should display an error message when the Reconcile API returns an error', async ({ page }) => {

    // mock-exception: ERR — Kustomization reconcile API 실패(500) 시 에러 메시지 UI 검증. 실클러스터가 요청 시점에 500을 내도록 만들 수 없음.
    await page.route('**/api/fluxcd/kustomizations/dashboard-test/kust-mut-reconcile/reconcile', async route => {
      await route.fulfill({
        status: 500,
        contentType: 'application/json',
        body: JSON.stringify({ error: 'Internal Server Error' }),
      });
    });

    await page.goto('/fluxcd/kustomization/dashboard-test/kust-mut-reconcile');
    await page.waitForLoadState('networkidle');

    const detailPage = page.getByTestId('kustomization-detail-page');
    await expect(detailPage).toBeVisible();

    const reconcileButton = detailPage.getByTestId('reconcile-button');
    await reconcileButton.click();

    const reconcileError = detailPage.getByTestId('reconcile-error');
    await expect(reconcileError).toBeVisible();

    await expect(reconcileError).toHaveAttribute('role', 'alert');

    await expect(reconcileButton).toBeEnabled({ timeout: 10000 });
    await expect(reconcileButton).toContainText(/reconcile now/i);

    const reconcileSpinner = detailPage.getByTestId('reconcile-spinner');
    await expect(reconcileSpinner).not.toBeVisible();
  });
});

test.describe('FluxCD API - POST /api/fluxcd/kustomizations/{namespace}/{name}/reconcile', () => {
  test('should return 200 and add the reconcile annotation when the Kustomization exists', async ({ request }) => {
  
    const response = await request.post(
      '/api/fluxcd/kustomizations/dashboard-test/kust-mut-reconcile/reconcile'
    );

    expect(response.ok()).toBeTruthy();
    expect(response.status()).toBe(200);

    expect(response.headers()['content-type']).toContain('application/json');

    const body = await response.json();
    expect(body).toHaveProperty('message');
    expect(body.message).toMatch(/reconcil/i);
  });

  test('should return 404 when the Kustomization resource does not exist', async ({ request }) => {

    const response = await request.post(
      '/api/fluxcd/kustomizations/dashboard-test/non-existent-resource/reconcile'
    );

    expect(response.status()).toBe(404);

    expect(response.headers()['content-type']).toContain('application/json');

    const body = await response.json();
    expect(body).toHaveProperty('error');
  });
});
