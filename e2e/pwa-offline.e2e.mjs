import { expect, test } from '@playwright/test';

test.describe('PWA Offline-First — Service Worker e Cache Real', () => {
  test('deve servir /manifest.webmanifest e /sw.js com headers corretos online', async ({
    page,
  }) => {
    const manifestResp = await page.request.get('/manifest.webmanifest');
    expect(manifestResp.status()).toBe(200);
    expect(manifestResp.headers()['content-type']).toContain('application/manifest+json');
    const manifestJson = await manifestResp.json();
    expect(manifestJson.start_url).toBe('/');
    expect(manifestJson.display).toBe('standalone');

    const swResp = await page.request.get('/sw.js');
    expect(swResp.status()).toBe(200);
    expect(swResp.headers()['cache-control']).toContain('no-store');
    expect(swResp.headers()['content-type']).toContain('javascript');
  });

  test('deve ativar Service Worker, renderizar Home offline após reload e traçar rota no Mapa offline', async ({
    context,
    page,
  }) => {
    const erros = [];
    page.on('pageerror', (err) => erros.push(err.message));

    await page.goto('/', { waitUntil: 'networkidle' });

    const swStatus = await page.evaluate(async () => {
      if (!('serviceWorker' in navigator)) {
        return { suportado: false };
      }
      const reg = await navigator.serviceWorker.ready;
      if (!navigator.serviceWorker.controller) {
        await new Promise((resolve) => {
          navigator.serviceWorker.addEventListener('controllerchange', resolve, { once: true });
          setTimeout(resolve, 2000);
        });
      }
      const cacheKeys = await caches.keys();
      return {
        suportado: true,
        ativo: reg.active?.state ?? null,
        controllerUrl: navigator.serviceWorker.controller?.scriptURL ?? null,
        cacheKeys,
      };
    });

    expect(swStatus.suportado).toBe(true);
    expect(swStatus.ativo).toBe('activated');
    if (!swStatus.controllerUrl) {
      await page.reload({ waitUntil: 'networkidle' });
    }
    const controllerDepois = await page.evaluate(
      () => navigator.serviceWorker.controller?.scriptURL ?? null
    );
    expect(controllerDepois).toContain('/sw.js');
    expect(swStatus.cacheKeys.some((k) => k.startsWith('tour-estacio-'))).toBe(true);

    // Ativa modo offline real no contexto do navegador
    await context.setOffline(true);

    // Garante que a rede está realmente cortada (sem falso positivo)
    const estadoOffline = await page.evaluate(async () => {
      let redeFalhou = false;
      try {
        await fetch('/sw.js', { cache: 'no-store' });
      } catch {
        redeFalhou = true;
      }
      return {
        onLine: navigator.onLine,
        redeFalhou,
      };
    });
    expect(estadoOffline.onLine).toBe(false);
    expect(estadoOffline.redeFalhou).toBe(true);

    // Recarrega a Home completamente offline
    await page.reload({ waitUntil: 'domcontentloaded' });
    await expect(page.locator('#view-home')).toBeVisible();
    await expect(page.locator('#blocks-grid .block-card')).toHaveCount(6);

    // Ainda offline, navega para o mapa com origem na Entrada e traça rota real
    await page.goto('/?polo=parangaba&origem=ENTRADA', { waitUntil: 'domcontentloaded' });
    await expect(page.locator('#view-map')).toBeVisible();
    await expect(page.locator('#map-hint-pill')).toBeVisible();

    await page.locator('#map-hint-pill').click();
    await page.locator('#search-query-input').fill('H103');
    const resultadoH103 = page.locator('#search-results-list .search-result-btn').first();
    await expect(resultadoH103).toContainText('H103');
    await resultadoH103.click();
    await page.locator('#search-start-route-btn').click();

    await expect(page.locator('#map-route-card')).toBeVisible();
    await expect(page.locator('#map-route-top-label')).toContainText('Entrada Principal');
    await expect(page.locator('#map-route-top-label')).toContainText('Sala H103');
    await expect(page.locator('#route-step-counter')).toContainText('Etapa 1 de 2');

    const canvasBox = await page.locator('#map canvas').boundingBox();
    expect(canvasBox?.width).toBeGreaterThan(200);
    expect(canvasBox?.height).toBeGreaterThan(200);

    expect(erros).toEqual([]);
  });
});
