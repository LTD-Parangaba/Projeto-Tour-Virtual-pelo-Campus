import fs from 'fs';
import path from 'path';

const WEB_ROOT = path.resolve(import.meta.dir, 'apps/web');
const BASE_SECURITY_HEADERS = {
  'X-Content-Type-Options': 'nosniff',
};

const ARQUIVOS_INTERNOS_BLOQUEADOS = new Set(['package.json', 'bun.lock', 'package-lock.json']);

/**
 * Resolve uma rota HTTP para um caminho físico estritamente contido em `apps/web`,
 * bloqueando tentativas de Path Traversal (inclusive com `..` codificado em URL) e
 * arquivos internos de build/manifesto (dotfiles, `package.json`, `bun.lock`, `node_modules`).
 *
 * @param {string} rawPathname Pathname da URL requisitada
 * @returns {{ valido: boolean, pathname: string, filePath?: string }} Resultado da resolução segura
 */
export function resolverCaminhoSeguro(rawPathname) {
  let decodedPath;
  try {
    decodedPath = decodeURIComponent(rawPathname || '/');
  } catch {
    return { valido: false, pathname: rawPathname || '/' };
  }

  if (decodedPath.includes('\0')) {
    return { valido: false, pathname: decodedPath };
  }

  const pathname = decodedPath === '/' ? '/index.html' : decodedPath;
  const relativePath = pathname.replace(/^\/+/, '');
  const resolvedPath = path.resolve(WEB_ROOT, relativePath);

  const dentroDeWebRoot =
    resolvedPath === WEB_ROOT || resolvedPath.startsWith(`${WEB_ROOT}${path.sep}`);

  if (!dentroDeWebRoot) {
    return { valido: false, pathname };
  }

  const segmentos = path.relative(WEB_ROOT, resolvedPath).split(path.sep).filter(Boolean);

  const ehInterno = segmentos.some(
    (seg) =>
      seg.startsWith('.') ||
      seg === 'node_modules' ||
      seg.startsWith('vite.config') ||
      ARQUIVOS_INTERNOS_BLOQUEADOS.has(seg)
  );

  if (ehInterno) {
    return { valido: false, pathname };
  }

  return { valido: true, pathname, filePath: resolvedPath };
}

function obterCacheControl(pathname) {
  if (pathname === '/index.html') {
    return 'no-store';
  }
  if (pathname.startsWith('/public/data/') || pathname.startsWith('/public/geojson/')) {
    return 'public, max-age=3600, stale-while-revalidate=86400';
  }
  return 'public, max-age=300';
}

/**
 * Handler HTTP principal do servidor estático e semântico da aplicação web.
 *
 * @param {Request} req Requisição HTTP recebida pelo Bun
 * @returns {Promise<Response>} Resposta HTTP com headers de segurança e cache
 */
export async function handleRequest(req) {
  const url = new URL(req.url);
  const resolucao = resolverCaminhoSeguro(url.pathname);

  if (!resolucao.valido || !resolucao.filePath) {
    return new Response(
      JSON.stringify({
        erro: 'Acesso negado',
        status: 403,
        pathname: url.pathname,
      }),
      {
        status: 403,
        headers: {
          ...BASE_SECURITY_HEADERS,
          'Content-Type': 'application/json; charset=utf-8',
          'Cache-Control': 'no-store',
        },
      }
    );
  }

  const { pathname, filePath } = resolucao;

  if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
    const file = Bun.file(filePath);
    const headers = new Headers(BASE_SECURITY_HEADERS);
    if (file.type) {
      headers.set('Content-Type', file.type);
    }
    headers.set('Cache-Control', obterCacheControl(pathname));
    return new Response(file, { headers });
  }

  if (pathname === '/index.html') {
    return new Response(
      `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Tour Virtual LTD — Ambiente Pronto</title>
  <style>
    body { font-family: system-ui, sans-serif; background: #0c0c0e; color: #f4f4f6; display: flex; align-items: center; justify-content: center; min-height: 100vh; margin: 0; }
    .card { text-align: center; border: 1px solid rgba(255,255,255,0.1); padding: 2.5rem; border-radius: 12px; background: #141417; max-width: 480px; box-shadow: 0 8px 32px rgba(0,0,0,0.4); }
    h1 { color: #ff2a2a; margin-top: 0; font-size: 1.5rem; }
    p { color: #a1a1aa; line-height: 1.6; }
    code { background: #202025; color: #fff; padding: 0.2rem 0.5rem; border-radius: 4px; font-size: 0.9em; }
  </style>
</head>
<body>
  <div class="card">
    <h1>🚀 LTD Parangaba — Tour Virtual</h1>
    <p>Ambiente de desenvolvimento Bun & Docker ativo na porta ${Number(process.env.PORT) || 3000}.</p>
    <p>Pronto para receber a interface da Sprint 1 em <code>apps/web/index.html</code>.</p>
  </div>
</body>
</html>`,
      {
        headers: {
          ...BASE_SECURITY_HEADERS,
          'Content-Type': 'text/html; charset=utf-8',
          'Cache-Control': 'no-store',
        },
      }
    );
  }

  return new Response(
    JSON.stringify({
      erro: 'Recurso não encontrado',
      status: 404,
      pathname: url.pathname,
    }),
    {
      status: 404,
      headers: {
        ...BASE_SECURITY_HEADERS,
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': 'no-store',
      },
    }
  );
}

if (import.meta.main) {
  const port = Number(process.env.PORT) || 3000;
  const server = Bun.serve({
    port,
    fetch: handleRequest,
  });
  console.info(`🚀 Servidor Tour Virtual rodando em http://localhost:${server.port}`);
}
