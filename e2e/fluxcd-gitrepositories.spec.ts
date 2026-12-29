import { test, expect } from '@playwright/test';
import { execSync } from 'child_process';

/**
 * GitHub Actions는 pull_request에서 GITHUB_HEAD_REF를, push·workflow_dispatch에서 GITHUB_REF_NAME을
 * 세운다 — 브랜치 목록 검증이 '테스트를 실행한 브랜치'와 어긋나면 가짜로 통과한다.
 */
function getCurrentCIBranch(): string {
  const headRef = process.env.GITHUB_HEAD_REF;
  if (headRef && headRef.trim()) {
    return headRef.trim();
  }

  const refName = process.env.GITHUB_REF_NAME;
  if (refName && refName.trim() && !refName.includes('/merge')) {
    return refName.trim();
  }

  try {
    const branch = execSync('git branch --show-current', { encoding: 'utf8' }).trim();
    if (branch) {
      return branch;
    }
  } catch {
    // git이 없거나 저장소가 아니면 브랜치 이름을 못 얻는다 — 이때는 'main'으로 간다.
  }

  return 'main';
}

type PageParam = Parameters<typeof test>[1] extends (...args: infer A) => unknown ? A[0] : never;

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

test.describe('FluxCD Tab - GitRepository List - Basic Rendering', () => {
  test('should display GitRepository list when navigating to FluxCD tab', async ({ page }) => {
    await page.goto('/flux');
    await page.waitForLoadState('networkidle');

    const fluxPage = page.getByTestId('flux-page').or(page.getByTestId('fluxcd-page'));
    await expect(fluxPage).toBeVisible();
  });

  test('should render GitRepository cards with name, namespace, status badge, URL, ref, revision, and interval', async ({ page }) => {
    await page.goto('/flux');
    await page.waitForLoadState('networkidle');

    const gitRepoCards = page.getByTestId('gitrepository-card');
    const cardCount = await gitRepoCards.count();
    expect(cardCount).toBeGreaterThanOrEqual(1);

    let fluxSystemCard = null;
    for (let i = 0; i < cardCount; i++) {
      const card = gitRepoCards.nth(i);
      const nameElement = card.getByTestId('gitrepository-name');
      const nameText = await nameElement.innerText();
      if (nameText === 'flux-system') {
        fluxSystemCard = card;
        break;
      }
    }

    expect(fluxSystemCard).toBeTruthy();
    if (!fluxSystemCard) return;

    const gitRepoName = fluxSystemCard.getByTestId('gitrepository-name');
    await expect(gitRepoName).toBeVisible();
    expect(await gitRepoName.innerText()).toBe('flux-system');

    const gitRepoNamespace = fluxSystemCard.getByTestId('gitrepository-namespace');
    await expect(gitRepoNamespace).toBeVisible();
    expect(await gitRepoNamespace.innerText()).toBe('dashboard-test');

    const statusBadge = fluxSystemCard.getByTestId('status-badge');
    await expect(statusBadge).toBeVisible();

    const gitRepoUrl = fluxSystemCard.getByTestId('gitrepository-url');
    await expect(gitRepoUrl).toBeVisible();
    await expect(gitRepoUrl).toContainText('github.com/dlddu/kubernetes-dashboard');

    const gitRepoRef = fluxSystemCard.getByTestId('gitrepository-ref');
    await expect(gitRepoRef).toBeVisible();
    await expect(gitRepoRef).toContainText('main');

    const gitRepoRevision = fluxSystemCard.getByTestId('gitrepository-revision');
    await expect(gitRepoRevision).toBeVisible();
    await expect(gitRepoRevision).toContainText('main@sha1:abc123def456');

    const gitRepoInterval = fluxSystemCard.getByTestId('gitrepository-interval');
    await expect(gitRepoInterval).toBeVisible();
    await expect(gitRepoInterval).toContainText('1m');
  });
});

test.describe('FluxCD Tab - GitRepository List - Summary Cards', () => {
  test('should display correct counts on Ready, Not Ready, and Suspended summary cards', async ({ page }) => {
    await page.goto('/flux');
    await page.waitForLoadState('networkidle');

    const summaryCardReady = page.getByTestId('summary-card-gitrepo-ready');
    await expect(summaryCardReady).toBeVisible();

    const summaryCardNotReady = page.getByTestId('summary-card-gitrepo-not-ready');
    await expect(summaryCardNotReady).toBeVisible();

    const summaryCardSuspended = page.getByTestId('summary-card-gitrepo-suspended');
    await expect(summaryCardSuspended).toBeVisible();

    await expect(summaryCardReady).toContainText(/[1-9]/);

    await expect(summaryCardNotReady).toContainText(/[1-9]/);

    await expect(summaryCardSuspended).toContainText(/[1-9]/);
  });
});

test.describe('FluxCD Tab - GitRepository List - Status Filtering', () => {
  // No API mocking — tests use real cluster data from test/fixtures/ YAML resources.

  test('should show only Ready GitRepositories when the Ready summary card is clicked', async ({ page }) => {
    await gotoFluxGitRepositories(page);

    const allCards = page.getByTestId('gitrepository-card');
    await expect(allCards.first()).toBeVisible();
    const totalCount = await allCards.count();
    expect(totalCount).toBeGreaterThanOrEqual(1);

    await page.getByTestId('summary-card-gitrepo-ready').click();

    await expect(page.getByTestId('summary-card-gitrepo-ready')).toHaveAttribute('aria-pressed', 'true');

    const filtered = page.getByTestId('gitrepository-card');
    const filteredCount = await filtered.count();
    expect(filteredCount).toBeGreaterThanOrEqual(1);
    expect(filteredCount).toBeLessThanOrEqual(totalCount);
    for (let i = 0; i < filteredCount; i++) {
      await expect(filtered.nth(i).getByTestId('status-badge')).toHaveText('Ready');
    }

    expect(await findGitRepositoryCardByName(page, 'app-source')).toBeNull();
  });

  test('should show only Not Ready GitRepositories when the Not Ready summary card is clicked', async ({ page }) => {
    await gotoFluxGitRepositories(page);
    await expect(page.getByTestId('gitrepository-card').first()).toBeVisible();

    await page.getByTestId('summary-card-gitrepo-not-ready').click();

    const filtered = page.getByTestId('gitrepository-card');
    const filteredCount = await filtered.count();
    expect(filteredCount).toBeGreaterThanOrEqual(1);
    for (let i = 0; i < filteredCount; i++) {
      await expect(filtered.nth(i).getByTestId('status-badge')).toHaveText('NotReady');
    }

    expect(await findGitRepositoryCardByName(page, 'app-source')).toBeTruthy();
  });

  test('should show only Suspended GitRepositories when the Suspended summary card is clicked', async ({ page }) => {
    await gotoFluxGitRepositories(page);
    await expect(page.getByTestId('gitrepository-card').first()).toBeVisible();

    await page.getByTestId('summary-card-gitrepo-suspended').click();

    const filtered = page.getByTestId('gitrepository-card');
    const filteredCount = await filtered.count();
    expect(filteredCount).toBeGreaterThanOrEqual(1);
    for (let i = 0; i < filteredCount; i++) {
      await expect(filtered.nth(i).getByTestId('status-badge')).toHaveText('Suspended');
    }

    expect(await findGitRepositoryCardByName(page, 'infra-repo')).toBeTruthy();
  });

  test('should clear the filter and show all GitRepositories when the active summary card is clicked again', async ({ page }) => {

    await gotoFluxGitRepositories(page);
    const allCards = page.getByTestId('gitrepository-card');
    await expect(allCards.first()).toBeVisible();
    const totalCount = await allCards.count();

    const readyCard = page.getByTestId('summary-card-gitrepo-ready');
    await readyCard.click();
    await expect(readyCard).toHaveAttribute('aria-pressed', 'true');
    await readyCard.click();

    await expect(readyCard).toHaveAttribute('aria-pressed', 'false');
    await expect(page.getByTestId('gitrepository-card')).toHaveCount(totalCount);
  });

  test('should filter GitRepositories independently from the Kustomizations section', async ({ page }) => {
  
    await gotoFluxGitRepositories(page);
    const kustomizationCards = page.getByTestId('kustomization-card');
    await expect(kustomizationCards.first()).toBeVisible();
    const kustomizationTotal = await kustomizationCards.count();

    await page.getByTestId('summary-card-gitrepo-suspended').click();

    const grCards = page.getByTestId('gitrepository-card');
    const grCount = await grCards.count();
    expect(grCount).toBeGreaterThanOrEqual(1);
    for (let i = 0; i < grCount; i++) {
      await expect(grCards.nth(i).getByTestId('status-badge')).toHaveText('Suspended');
    }

    await expect(page.getByTestId('kustomization-card')).toHaveCount(kustomizationTotal);
    await expect(page.getByTestId('summary-card-suspended')).toHaveAttribute('aria-pressed', 'false');
  });
});

test.describe('FluxCD API - GET /api/fluxcd/gitrepositories', () => {
  test('should return all GitRepositories across namespaces when no namespace filter is applied', async ({ request }) => {
    const response = await request.get('/api/fluxcd/gitrepositories');

    expect(response.ok()).toBeTruthy();
    expect(response.status()).toBe(200);
    expect(response.headers()['content-type']).toContain('application/json');

    const body = await response.json();
    expect(Array.isArray(body)).toBeTruthy();
    expect(body.length).toBeGreaterThanOrEqual(3);
  });

  test('should return only GitRepositories in the specified namespace when ns query param is provided', async ({ request }) => {
    const response = await request.get('/api/fluxcd/gitrepositories?ns=dashboard-test');

    expect(response.ok()).toBeTruthy();
    expect(response.status()).toBe(200);

    const body = await response.json();
    expect(Array.isArray(body)).toBeTruthy();
    expect(body.length).toBeGreaterThanOrEqual(1);

    for (const item of body) {
      expect(item.namespace).toBe('dashboard-test');
    }
  });

  test('should return an empty array when the namespace has no GitRepositories', async ({ request }) => {
    const response = await request.get('/api/fluxcd/gitrepositories?ns=dashboard-empty');

    expect(response.ok()).toBeTruthy();
    expect(response.status()).toBe(200);
    expect(response.headers()['content-type']).toContain('application/json');

    const body = await response.json();
    expect(Array.isArray(body)).toBeTruthy();
    expect(body.length).toBe(0);
  });
});
