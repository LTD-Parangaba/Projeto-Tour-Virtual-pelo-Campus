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
      if (reg.active && reg.active.state !== 'activated') {
        await new Promise((resolve) => {
          reg.active.addEventListener('statechange', function onChange() {
            if (reg.active?.state === 'activated') {
              reg.active.removeEventListener('statechange', onChange);
              resolve();
            }
          });
          setTimeout(resolve, 3000);
        });
      }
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

    // Ainda offline, navega para a Home, verifica botão de campo livre do FAB e abre/sai com ?campo=1
    await page.goto('/', { waitUntil: 'domcontentloaded' });
    await expect(page.locator('#btn-open-campo-home')).toBeVisible();
    const campoOpenPillOk = await page.evaluate(() => {
      const btn = document.getElementById('btn-open-campo-home');
      const pill = btn?.querySelector('.explore-open-pill');
      const r = pill?.getBoundingClientRect();
      if (!r || r.width === 0) {
        return false;
      }
      const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
      return Boolean(hit && btn.contains(hit));
    });
    expect(campoOpenPillOk).toBe(true);
    await page.locator('#btn-open-campo-home').click();
    await expect(page.locator('#campo-afericao-panel')).toBeVisible();
    await page.locator('#campo-btn-sair').click();
    await expect(page.locator('#view-home')).toBeVisible();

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

  test('deve abrir /campo offline com Service Worker, capturar GPS simulado e exportar JSON', async ({
    context,
    page,
  }) => {
    const erros = [];
    page.on('pageerror', (err) => erros.push(err.message));

    await context.grantPermissions(['geolocation']);
    await context.setGeolocation({ latitude: -3.766498, longitude: -38.574519, accuracy: 6 });

    await page.goto('/', { waitUntil: 'networkidle' });
    await page.evaluate(async () => {
      await navigator.serviceWorker.ready;
    });
    await page.reload({ waitUntil: 'networkidle' });

    await context.setOffline(true);
    await page.goto('/campo', { waitUntil: 'domcontentloaded' });

    await expect(page.locator('#view-map')).toBeVisible();
    await expect(page.locator('#campo-afericao-panel')).toBeVisible();
    await expect(page.locator('#campo-status-title')).toContainText('Posicione-se na Entrada');
    await expect(page.locator('#campo-signal-badge')).toContainText('Bom (6 m)');

    await page.locator('#campo-btn-iniciar').click();
    await expect(page.locator('#campo-val-andar')).toContainText('1/3 · Térreo');
    await expect(page.locator('#campo-val-progresso')).toContainText('1/58');

    // Painel docado abaixo de .map-stage sem obstruir botões de zoom, pisos ou orientação
    await expect(page.locator('#map-hint-pill')).toBeHidden();
    const semColisaoHud = await page.evaluate(() => {
      const panel = document.getElementById('campo-afericao-panel')?.getBoundingClientRect();
      const ids = [
        'btn-zoom-in',
        'btn-zoom-out',
        'btn-toggle-orientation',
        'btn-center-user',
        'map-floor-controls',
      ];
      return ids.every((id) => {
        const el = document.getElementById(id);
        const r = el?.getBoundingClientRect();
        if (!panel || !r || r.width === 0) {
          return false;
        }
        const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
        return r.bottom <= panel.top + 1 && Boolean(hit && (el === hit || el.contains(hit)));
      });
    });
    expect(semColisaoHud).toBe(true);

    // Simula caminhada até a Praça Central -> captura automática
    await context.setGeolocation({ latitude: -3.766758, longitude: -38.57491, accuracy: 5 });
    await expect(page.locator('#campo-val-progresso')).toContainText('2/58');

    // Avança Térreo -> 1º Andar -> 2º Andar e confirma ponto manual em cada piso
    await page.locator('#campo-btn-next-floor').click();
    await expect(page.locator('#campo-val-andar')).toContainText('2/3 · 1º Andar');
    await expect(page.locator('#campo-val-progresso')).toContainText('0/36');
    await page.locator('#campo-btn-confirm-point').click();
    await expect(page.locator('#campo-val-progresso')).toContainText('1/36');

    await page.locator('#campo-btn-next-floor').click();
    await expect(page.locator('#campo-val-andar')).toContainText('3/3 · 2º Andar');
    await expect(page.locator('#campo-val-progresso')).toContainText('0/29');
    await page.locator('#campo-btn-confirm-point').click();
    await expect(page.locator('#campo-val-progresso')).toContainText('1/29');

    await page.locator('#campo-btn-export').click();
    await expect(page.locator('#campo-modal-concluido')).toBeVisible();
    await expect(page.locator('#campo-modal-pontos')).toContainText('4');

    const [download] = await Promise.all([
      page.waitForEvent('download'),
      page.locator('#campo-btn-download-json').click(),
    ]);
    expect(download.suggestedFilename()).toMatch(/^afericao-parangaba-.*\.json$/);
    const jsonPath = await download.path();
    const fs = await import('fs');
    const payload = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
    expect(payload.versao).toBe(2);
    expect(payload.resumo.totalPontosConcluidos).toBe(4);
    expect(payload.resumo.totaisPorAndar['Térreo'].total).toBe(58);
    expect(payload.resumo.totaisPorAndar['1º Andar'].total).toBe(36);
    expect(payload.resumo.totaisPorAndar['2º Andar'].total).toBe(29);
    expect(payload.geojson.type).toBe('FeatureCollection');

    await page.reload({ waitUntil: 'domcontentloaded' });
    await expect(page.locator('#campo-afericao-panel')).toBeVisible();
    await expect(page.locator('#campo-val-andar')).toContainText('3/3 · 2º Andar');
    await expect(page.locator('#campo-val-progresso')).toContainText('1/29');

    // Fechar via botão Voltar superior também limpa modo campo sem vazar painel no mapa normal
    await page.locator('#btn-map-back').click();
    await expect(page.locator('#view-home')).toBeVisible();
    await page.locator('#btn-open-map-explore').click();
    await expect(page.locator('#view-map')).toBeVisible();
    await expect(page.locator('#campo-afericao-panel')).toHaveCount(0);

    expect(erros).toEqual([]);
  });
});
