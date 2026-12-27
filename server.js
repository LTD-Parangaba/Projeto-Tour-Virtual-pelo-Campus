import fs from 'fs';
import path from 'path';

const WEB_ROOT = path.resolve(import.meta.dir, 'apps/web');
const DIST_ROOT = path.resolve(WEB_ROOT, 'dist');
const PUBLIC_DATA_ROOT = path.resolve(WEB_ROOT, 'public/data');

const BASE_SECURITY_HEADERS = {
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'same-origin',
};

const ARQUIVOS_INTERNOS_BLOQUEADOS = new Set(['package.json', 'bun.lock', 'package-lock.json']);

function estaDentroDe(caminho, base) {
  return caminho === base || caminho.startsWith(`${base}${path.sep}`);
}

function possuiSegmentoInterno(base, caminhoResolvido) {
  const segmentos = path.relative(base, caminhoResolvido).split(path.sep).filter(Boolean);
  return segmentos.some(
    (seg) =>
      seg.startsWith('.') ||
      seg === 'node_modules' ||
      seg.startsWith('vite.config') ||
      ARQUIVOS_INTERNOS_BLOQUEADOS.has(seg)
  );
}

/**
 * Resolve uma rota HTTP para um caminho físico estritamente contido no build de produção
 * (`apps/web/dist`) ou na base de dados estática (`/data/*` -> `apps/web/public/data/*`),
 * bloqueando Path Traversal (inclusive codificado em URL), null-byte e arquivos internos.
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

  const pathname =
    decodedPath === '/' || decodedPath === '/campo' || decodedPath === '/campo/'
      ? '/index.html'
      : decodedPath;
  const relativePath = pathname.replace(/^\/+/, '');
  const distDisponivel = fs.existsSync(path.join(DIST_ROOT, 'index.html'));

  // Contrato canônico unificado entre Vite e servidor de produção: /data/*
  if (pathname === '/data' || pathname.startsWith('/data/')) {
    const subCaminho = pathname.replace(/^\/data\/?/, '');
    const candidatoDist = path.resolve(DIST_ROOT, 'data', subCaminho);
    const candidatoPublic = path.resolve(PUBLIC_DATA_ROOT, subCaminho);

    if (
      !estaDentroDe(candidatoDist, path.join(DIST_ROOT, 'data')) ||
      !estaDentroDe(candidatoPublic, PUBLIC_DATA_ROOT)
    ) {
      return { valido: false, pathname };
    }

    if (
      possuiSegmentoInterno(PUBLIC_DATA_ROOT, candidatoPublic) ||
      possuiSegmentoInterno(path.join(DIST_ROOT, 'data'), candidatoDist)
    ) {
      return { valido: false, pathname };
    }

    const filePath =
      distDisponivel && fs.existsSync(candidatoDist) && fs.statSync(candidatoDist).isFile()
        ? candidatoDist
        : candidatoPublic;

    return { valido: true, pathname, filePath };
  }

  const raizAtiva = distDisponivel ? DIST_ROOT : WEB_ROOT;
  const resolvedPath = path.resolve(raizAtiva, relativePath);

  if (!estaDentroDe(resolvedPath, raizAtiva) || possuiSegmentoInterno(raizAtiva, resolvedPath)) {
    return { valido: false, pathname };
  }

  return { valido: true, pathname, filePath: resolvedPath };
}

function obterCacheControl(pathname) {
  if (
    pathname === '/index.html' ||
    pathname === '/sw.js' ||
    pathname === '/precache-manifest.json'
  ) {
    return 'no-store';
  }
  if (pathname.startsWith('/data/')) {
    return 'public, max-age=3600, stale-while-revalidate=86400';
  }
  if (pathname.startsWith('/assets/')) {
    return 'public, max-age=31536000, immutable';
  }
  return 'public, max-age=300';
}

function obterContentType(filePath, bunFile) {
  if (filePath.endsWith('.geojson')) {
    return 'application/geo+json; charset=utf-8';
  }
  if (filePath.endsWith('.webmanifest')) {
    return 'application/manifest+json; charset=utf-8';
  }
  if (bunFile.type) {
    return bunFile.type;
  }
  return null;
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
    const contentType = obterContentType(filePath, file);
    if (contentType) {
      headers.set('Content-Type', contentType);
    }
    headers.set('Cache-Control', obterCacheControl(pathname));
    return new Response(file, { headers });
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
