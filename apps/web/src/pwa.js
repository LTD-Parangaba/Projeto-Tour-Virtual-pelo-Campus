/**
 * Registro desacoplado do Service Worker para modo PWA Offline-First.
 * Ignora ambientes sem suporte (ou dev server HMR) sem lançar exceções.
 *
 * @param {object} [opcoes]
 * @param {Navigator} [opcoes.navigatorObj] Instância de navigator para injeção em testes
 * @param {boolean} [opcoes.isProd] Flag indicando build de produção
 * @returns {Promise<ServiceWorkerRegistration | null>}
 */
export async function registrarServiceWorker({
  navigatorObj = typeof navigator !== 'undefined' ? navigator : null,
  isProd = Boolean(import.meta.env?.PROD),
} = {}) {
  if (!isProd || !navigatorObj || !('serviceWorker' in navigatorObj)) {
    return null;
  }

  try {
    return await navigatorObj.serviceWorker.register('/sw.js', { scope: '/' });
  } catch (err) {
    console.warn('[PWA] Falha ao registrar Service Worker:', err);
    return null;
  }
}
