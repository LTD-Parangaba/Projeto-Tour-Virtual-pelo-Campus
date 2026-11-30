import { expect, test } from '@playwright/test';

test.describe('Tour Virtual pelo Campus — Fluxos E2E Completos', () => {
  test('deve exibir Home enxuta sem mapa exposto e manter Estácio Via Corpvs "Em breve"', async ({
    page,
  }) => {
    const erros = [];
    page.on('pageerror', (err) => erros.push(err.message));

    await page.goto('/', { waitUntil: 'networkidle' });

    await expect(page.locator('#view-home')).toBeVisible();
    await expect(page.locator('#view-map')).toBeHidden();
    await expect(page.locator('#home-feedback-btn')).toBeVisible();
    await expect(page.locator('#blocks-grid .block-card')).toHaveCount(6);

    // Em viewport estreito (320px), nenhum card de bloco ou pílula superior pode estourar horizontalmente
    await page.setViewportSize({ width: 320, height: 568 });
    const homeCards = await page.locator('#blocks-grid .block-card').all();
    for (const card of homeCards) {
      const box = await card.boundingBox();
      expect(box?.x ?? 0).toBeGreaterThanOrEqual(0);
      expect((box?.x ?? 0) + (box?.width ?? 0)).toBeLessThanOrEqual(320.5);
    }

    await page.locator('#btn-open-campus-modal').click();
    const opcoes = page.locator('#campus-options .campus-option');
    await expect(opcoes).toHaveCount(2);
    await expect(opcoes.nth(0)).toContainText('Estácio Parangaba');
    await expect(opcoes.nth(1)).toContainText('Estácio Via Corpvs');
    await expect(opcoes.nth(1)).toContainText('Em breve');
    await expect(opcoes.nth(1)).toBeDisabled();
    await page.locator('#btn-close-campus').click();

    await page.locator('#btn-open-settings').click();
    await page.locator('label[for="modal-dark-checkbox"]').click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await page.locator('#btn-close-settings').click();

    expect(erros).toEqual([]);
  });

  test('deve abrir Bloco A em tela inteira com botão Voltar e focar PAR-T-NAE no mapa', async ({
    page,
  }) => {
    const erros = [];
    page.on('pageerror', (err) => erros.push(err.message));

    await page.setViewportSize({ width: 360, height: 640 });
    await page.goto('/', { waitUntil: 'networkidle' });

    await page.locator('#blocks-grid .block-card').first().click();

    const blockPage = page.locator('#block-sheet-backdrop');
    await expect(blockPage).toBeVisible();
    const box = await blockPage.boundingBox();
    expect(box?.width).toBeGreaterThanOrEqual(358);
    expect(box?.height).toBeGreaterThanOrEqual(638);
    await expect(page.locator('#btn-close-block-sheet')).toContainText('Voltar');

    const rowNae = page
      .locator('#block-sheet-list .sheet-room-row')
      .filter({ hasText: 'NAE' })
      .first();
    await expect(rowNae).toBeVisible();
    await rowNae.locator('.btn-room-map').click();

    await expect(page.locator('#view-map')).toBeVisible();
    await expect(page.locator('#map-poi-card')).toBeVisible();
    await expect(page.locator('#poi-title')).toContainText('NAE');

    await page.locator('#btn-poi-set-origin').click();
    await expect(page.locator('#map-poi-card')).toBeHidden();
    await expect(page.locator('#map-hint-pill')).toContainText('NAE');
    await expect(page.locator('#map-hint-pill')).toContainText('Toque no destino');

    expect(erros).toEqual([]);
  });

  test('deve validar busca estilo Uber, alerta de campos incompletos e traçar rota multi-etapas', async ({
    page,
  }) => {
    const erros = [];
    page.on('pageerror', (err) => erros.push(err.message));

    await page.goto('/', { waitUntil: 'networkidle' });
    await page.locator('#btn-open-search').click();

    // Tentar traçar rota sem selecionar destino exibe aviso com cooldown
    await page.locator('#search-start-route-btn').click();
    await expect(page.locator('#missing-route-modal')).toBeVisible();
    await page.locator('#btn-close-missing-alert').click();

    await page.locator('#search-query-input').fill('H103');
    const resultadoH103 = page.locator('#search-results-list .search-result-btn').first();
    await expect(resultadoH103).toContainText('H103');
    await resultadoH103.click();

    await page.locator('#search-start-route-btn').click();

    await expect(page.locator('#view-map')).toBeVisible();
    await expect(page.locator('#map-route-card')).toBeVisible();
    await expect(page.locator('#map-route-top-label')).toContainText('Entrada Principal');
    await expect(page.locator('#map-route-top-label')).toContainText('Sala H103');
    await expect(page.locator('#route-step-counter')).toContainText('Etapa 1 de 2');
    await expect(page.locator('#map-route-floor-text')).toContainText('Térreo');

    const canvasBox = await page.locator('#map canvas').boundingBox();
    expect(canvasBox?.width).toBeGreaterThan(200);
    expect(canvasBox?.height).toBeGreaterThan(200);

    // Clicar em Voltar durante rota ativa exige confirmação
    await page.locator('#btn-map-back').click();
    await expect(page.locator('#cancel-route-modal')).toBeVisible();
    await page.locator('#btn-confirm-cancel-route').click();
    await expect(page.locator('#view-map')).toBeHidden();

    expect(erros).toEqual([]);
  });

  test('deve percorrer rota PCD multi-etapas de 4 passos (PAR-1-MERCADO -> PAR-2-H202) e abrir Feedback', async ({
    page,
  }) => {
    const erros = [];
    page.on('pageerror', (err) => erros.push(err.message));

    await page.goto('/?origem=PAR-1-MERCADO&destino=PAR-2-H202&pcd=1', {
      waitUntil: 'networkidle',
    });

    await expect(page.locator('#view-map')).toBeVisible();
    await expect(page.locator('#route-pcd-pill')).toBeVisible();
    await expect(page.locator('#route-meta-summary')).toContainText('135 m');

    await page.setViewportSize({ width: 320, height: 568 });
    const pillBox = await page.locator('#map-route-top-pill').boundingBox();
    expect((pillBox?.x ?? 0) + (pillBox?.width ?? 0)).toBeLessThanOrEqual(320.5);

    const sequenciaAndares = ['1º Andar', 'Térreo', '1º Andar', '2º Andar'];
    for (let i = 0; i < sequenciaAndares.length; i += 1) {
      await expect(page.locator('#route-step-counter')).toContainText(
        `Etapa ${i + 1} de ${sequenciaAndares.length}`
      );
      await expect(page.locator('#route-step-floor-pill')).toContainText(sequenciaAndares[i]);
      await expect(page.locator('#map-route-floor-text')).toContainText(sequenciaAndares[i]);
      await page.locator('#btn-next-stage').click();
    }

    await expect(page.locator('#view-map')).toBeHidden();
    await expect(page.locator('#feedback-modal')).toBeVisible();
    await page.locator('#btn-submit-feedback').click();
    await expect(page.locator('#feedback-modal')).toBeHidden();

    expect(erros).toEqual([]);
  });

  test('deve aceitar origem QR oculta e destino=portaria_principal com /data/ ativo via server.js', async ({
    page,
  }) => {
    const erros = [];
    page.on('pageerror', (err) => erros.push(err.message));

    const respData = await page.request.get('/data/grafo_parangaba_completo.json');
    expect(respData.status()).toBe(200);

    await page.goto('/?origem=praca_central&destino=portaria_principal', {
      waitUntil: 'networkidle',
    });

    await expect(page.locator('#view-map')).toBeVisible();
    await expect(page.locator('#map-route-top-label')).toContainText('PRAÇA (QR)');
    await expect(page.locator('#map-route-top-label')).toContainText('Entrada Principal');
    await expect(page.locator('#route-step-title')).toContainText('Entrada Principal');

    expect(erros).toEqual([]);
  });
});
