import { afterAll, beforeAll, describe, expect, it } from 'bun:test';
import fs from 'fs';
import path from 'path';
import { calcularMenorCaminho, NOS_ESCADA_CONHECIDOS } from '../packages/core/dijkstra.js';
import { handleRequest, resolverCaminhoSeguro } from '../server.js';

describe('Arquitetura, HTTP Semântico & Contratos de Domínio', () => {
  const rootDir = path.resolve(import.meta.dir, '..');
  const packagesCoreDir = path.join(rootDir, 'packages/core');
  const publicDataDir = path.join(rootDir, 'apps/web/public/data');
  const grafoCompletoPath = path.join(publicDataDir, 'grafo_parangaba_completo.json');
  const geojsonP0Path = path.join(publicDataDir, 'campus_parangaba_p0.geojson');
  const geojsonP1Path = path.join(publicDataDir, 'campus_parangaba_p1.geojson');
  const geojsonP2Path = path.join(publicDataDir, 'campus_parangaba_p2.geojson');

  // ============================================================================
  // PILAR 1: HTTP Semântico & Transporte (server.js real)
  // ============================================================================
  describe('Pilar 1: HTTP Semântico & Transporte (server.js)', () => {
    let testServer;
    let baseUrl;

    beforeAll(() => {
      testServer = Bun.serve({
        port: 0,
        fetch: handleRequest,
      });
      baseUrl = `http://localhost:${testServer.port}`;
    });

    afterAll(() => {
      if (testServer) {
        testServer.stop(true);
      }
    });

    it('deve responder 200 OK com text/html e headers de segurança na rota principal (/)', async () => {
      const res = await fetch(`${baseUrl}/`);
      expect(res.status).toBe(200);
      expect(res.headers.get('content-type')).toContain('text/html');
      expect(res.headers.get('x-content-type-options')).toBe('nosniff');
      expect(res.headers.get('cache-control')).toBe('no-store');
      const text = await res.text();
      expect(text).toContain('Tour Virtual');
    });

    it('deve responder 200 OK com Cache-Control e nosniff ao solicitar arquivos canônicos em /data/', async () => {
      const res = await fetch(`${baseUrl}/data/campus_parangaba_p0.geojson`);
      expect(res.status).toBe(200);
      expect(res.headers.get('x-content-type-options')).toBe('nosniff');
      expect(res.headers.get('cache-control')).toContain('max-age=3600');
      const data = await res.json();
      expect(data.type).toBe('FeatureCollection');
      expect(Array.isArray(data.features)).toBe(true);

      const resGrafo = await fetch(`${baseUrl}/data/grafo_parangaba_completo.json`);
      expect(resGrafo.status).toBe(200);
      expect(resGrafo.headers.get('x-content-type-options')).toBe('nosniff');
      expect(resGrafo.headers.get('cache-control')).toContain('max-age=3600');
      const grafo = await resGrafo.json();
      expect(Array.isArray(grafo)).toBe(true);
      expect(grafo.length).toBeGreaterThan(0);
    });

    it('deve responder estritamente 404 Not Found (e NUNCA 200 com HTML de erro) para rotas inexistentes', async () => {
      const res = await fetch(`${baseUrl}/rota-inexistente.geojson`);
      expect(res.status).toBe(404);
      expect(res.headers.get('content-type')).toContain('application/json');
      expect(res.headers.get('x-content-type-options')).toBe('nosniff');

      const body = await res.json();
      expect(body.status).toBe(404);
      expect(body.erro).toBe('Recurso não encontrado');
    });

    it('deve bloquear tentativas de Path Traversal e null-byte fora de apps/web', async () => {
      expect(resolverCaminhoSeguro('/campo').pathname).toBe('/index.html');
      expect(resolverCaminhoSeguro('/campo/').pathname).toBe('/index.html');
      expect(resolverCaminhoSeguro('/../../package.json').valido).toBe(false);
      expect(resolverCaminhoSeguro('/%2e%2e/%2e%2e/package.json').valido).toBe(false);
      expect(resolverCaminhoSeguro('/data/campus_parangaba_p0.geojson').valido).toBe(true);
      expect(resolverCaminhoSeguro('/data/../../package.json').valido).toBe(false);

      const resCampo = await fetch(`${baseUrl}/campo`);
      expect(resCampo.status).toBe(200);
      expect(resCampo.headers.get('cache-control')).toContain('no-store');
      expect(resCampo.headers.get('content-type')).toContain('text/html');

      const resNullByte = await fetch(`${baseUrl}/data/test%00.json`);
      expect(resNullByte.status).toBe(403);
      expect(resNullByte.headers.get('x-content-type-options')).toBe('nosniff');

      const resTraversal = await fetch(`${baseUrl}/%2e%2e/%2e%2e/package.json`);
      expect([403, 404]).toContain(resTraversal.status);
      expect(resTraversal.headers.get('x-content-type-options')).toBe('nosniff');
    });
  });

  // ============================================================================
  // PILAR 2: Arquitetura Limpa & Isomorfismo do Core (Zero Node/DOM)
  // ============================================================================
  describe('Pilar 2: Arquitetura Limpa & Isomorfismo (packages/core/)', () => {
    it('módulos do core não devem importar APIs exclusivas do Node/Bun (fs, path, os, child_process)', () => {
      const coreFiles = fs
        .readdirSync(packagesCoreDir)
        .filter((file) => file.endsWith('.js') || file.endsWith('.mjs'));

      expect(coreFiles.length).toBeGreaterThan(0);

      const forbiddenNodeImports = [
        "from 'fs'",
        'from "fs"',
        "from 'path'",
        'from "path"',
        "from 'os'",
        'from "os"',
        "from 'child_process'",
        'from "child_process"',
        "from 'http'",
        'from "http"',
      ];

      for (const file of coreFiles) {
        const content = fs.readFileSync(path.join(packagesCoreDir, file), 'utf8');
        for (const forbidden of forbiddenNodeImports) {
          expect(content.includes(forbidden)).toBe(false);
        }
      }
    });

    it('módulos do core não devem acessar APIs globais de navegador (window, document, localStorage)', () => {
      const coreFiles = fs
        .readdirSync(packagesCoreDir)
        .filter((file) => file.endsWith('.js') || file.endsWith('.mjs'));

      const forbiddenBrowserGlobals = [
        'window.',
        'document.',
        'localStorage.',
        'sessionStorage.',
        'navigator.',
      ];

      for (const file of coreFiles) {
        const content = fs.readFileSync(path.join(packagesCoreDir, file), 'utf8');
        for (const forbidden of forbiddenBrowserGlobals) {
          expect(content.includes(forbidden)).toBe(false);
        }
      }
    });

    it('todo o repositório deve respeitar o ADR-0001 (Zero navigator.geolocation fora do adaptador autorizado)', () => {
      const arquivosPermitidosGeolocation = new Set([
        path.join(rootDir, 'apps', 'web', 'src', 'campo-afericao.js'),
      ]);
      const searchDirs = [
        path.join(rootDir, 'apps'),
        path.join(rootDir, 'packages'),
        path.join(rootDir, 'server.js'),
      ];

      function scanDir(dir) {
        if (!fs.existsSync(dir)) {
          return;
        }
        const stat = fs.statSync(dir);
        if (stat.isFile()) {
          if (arquivosPermitidosGeolocation.has(dir)) {
            return;
          }
          const content = fs.readFileSync(dir, 'utf8');
          expect(content.includes('navigator.geolocation')).toBe(false);
          expect(content.includes('geolocation.watchPosition')).toBe(false);
          return;
        }
        for (const entry of fs.readdirSync(dir)) {
          if (entry === 'node_modules' || entry === '.git' || entry === 'dist') {
            continue;
          }
          scanDir(path.join(dir, entry));
        }
      }

      for (const d of searchDirs) {
        scanDir(d);
      }
    });
  });

  // ============================================================================
  // PILAR 3: Contratos de Saída e Previsibilidade de Dados (Data Contracts)
  // ============================================================================
  describe('Pilar 3: Contratos de Dados do Motor Algorítmico', () => {
    const campusMock = {
      pontos: [
        { id: 'P1', nome: 'Ponto 1', andar: 0 },
        { id: 'P2', nome: 'Ponto 2', andar: 0 },
      ],
      conexoes: [{ origem: 'P1', destino: 'P2', distancia: 10, acessivel: true }],
    };

    it('deve retornar contrato uniforme { sucesso: false, mensagemErro } para entradas inválidas (sem lançar exceção não tratada)', () => {
      // Origem inexistente
      const resOrigemInvalida = calcularMenorCaminho(campusMock, 'INEXISTENTE', 'P2');
      expect(resOrigemInvalida).toBeObject();
      expect(resOrigemInvalida.sucesso).toBe(false);
      expect(typeof resOrigemInvalida.mensagemErro).toBe('string');
      expect(resOrigemInvalida.mensagemErro.length).toBeGreaterThan(0);

      // Destino inexistente
      const resDestinoInvalido = calcularMenorCaminho(campusMock, 'P1', 'INEXISTENTE');
      expect(resDestinoInvalido.sucesso).toBe(false);
      expect(typeof resDestinoInvalido.mensagemErro).toBe('string');

      // Mesma origem e destino respeita o modo solicitado em rotaAcessivel
      const resMesmoPonto = calcularMenorCaminho(campusMock, 'P1', 'P1');
      expect(resMesmoPonto.sucesso).toBe(true);
      expect(resMesmoPonto.distanciaTotal).toBe(0);
      expect(resMesmoPonto.rotaAcessivel).toBe(false);
      expect(Array.isArray(resMesmoPonto.caminho)).toBe(true);
      expect(resMesmoPonto.caminho.length).toBe(1);

      const resMesmoPontoPcd = calcularMenorCaminho(campusMock, 'P1', 'P1', true);
      expect(resMesmoPontoPcd.sucesso).toBe(true);
      expect(resMesmoPontoPcd.rotaAcessivel).toBe(true);
    });

    it('em caso de sucesso, distanciaTotal deve ser estritamente number finito >= 0 e caminho deve ser array', () => {
      const res = calcularMenorCaminho(campusMock, 'P1', 'P2', false);
      expect(res.sucesso).toBe(true);
      expect(typeof res.distanciaTotal).toBe('number');
      expect(Number.isFinite(res.distanciaTotal)).toBe(true);
      expect(res.distanciaTotal).toBeGreaterThan(0);
      expect(Array.isArray(res.caminho)).toBe(true);
      expect(res.caminho.length).toBe(2);
    });
  });

  // ============================================================================
  // PILAR 4: Invariantes Topológicas e PCD Universais (Sem Números Mágicos)
  // ============================================================================
  describe('Pilar 4: Invariantes Topológicas e de Acessibilidade PCD', () => {
    it('invariante universal: nenhum nó presente nos GeoJSONs de pavimento pode ser órfão no grafo unificado', () => {
      const grafo = JSON.parse(fs.readFileSync(grafoCompletoPath, 'utf8'));
      const nosNoGrafo = new Set();
      for (const a of grafo) {
        nosNoGrafo.add(a.origem);
        nosNoGrafo.add(a.destino);
      }

      const pavimentos = [geojsonP0Path, geojsonP1Path, geojsonP2Path];
      for (const p of pavimentos) {
        if (!fs.existsSync(p)) {
          continue;
        }
        const gj = JSON.parse(fs.readFileSync(p, 'utf8'));
        for (const f of gj.features) {
          if (f.geometry.type === 'Point') {
            const id = f.properties.id || f.id;
            // Todo nó navegável deve estar presente em ao menos uma aresta do grafo
            expect(nosNoGrafo.has(id)).toBe(true);
          }
        }
      }
    });

    it('invariante de acessibilidade: em rotas com somenteAcessivel === true, nenhuma aresta de transição vertical pode ser escada', () => {
      const grafo = JSON.parse(fs.readFileSync(grafoCompletoPath, 'utf8'));
      const geojsons = [geojsonP0Path, geojsonP1Path, geojsonP2Path].map((p) =>
        JSON.parse(fs.readFileSync(p, 'utf8'))
      );

      const mapaPontos = new Map();
      for (const gj of geojsons) {
        for (const f of gj.features) {
          if (f.geometry.type === 'Point') {
            const id = f.properties.id || f.id;
            if (!mapaPontos.has(id)) {
              mapaPontos.set(id, {
                id,
                nome: f.properties.nome,
                andar: f.properties.pavimento,
              });
            }
          }
        }
      }

      const dados = {
        pontos: Array.from(mapaPontos.values()),
        conexoes: grafo,
      };

      // Teste com rota entre andares (Térreo -> 2º Andar): Portaria até Sala H202 (2º Andar)
      const rotaPcd = calcularMenorCaminho(dados, 'PAR-T-PORTARIA', 'PAR-2-H202', true);
      expect(rotaPcd.sucesso).toBe(true);

      // Invariante PCD: nenhuma escada pode aparecer em rotas acessíveis e o caminho usa rampa/elevador válidos
      expect(rotaPcd.caminho.some((p) => NOS_ESCADA_CONHECIDOS.has(p.id))).toBe(false);
      expect(
        rotaPcd.caminho.some((p) => p.id === 'PAR-T-RAMPA-PCD-1' || p.id === 'PAR-T-RAMPA-F')
      ).toBe(true);
      expect(
        rotaPcd.caminho.some((p) => p.id === 'PAR-1-ELEVADOR-H' || p.id === 'PAR-1-RAMPA-F')
      ).toBe(true);

      // Bloco F (Térreo -> 2º Andar) deve usar obrigatoriamente a Rampa NTI / Bloco F (PAR-T-RAMPA-F)
      const rotaBlocoFPcd = calcularMenorCaminho(dados, 'PAR-T-PORTARIA', 'PAR-2-F204', true);
      expect(rotaBlocoFPcd.sucesso).toBe(true);
      expect(rotaBlocoFPcd.caminho.some((p) => NOS_ESCADA_CONHECIDOS.has(p.id))).toBe(false);
      expect(rotaBlocoFPcd.caminho.some((p) => p.id === 'PAR-T-RAMPA-F')).toBe(true);

      // Descida vertical (2º Andar -> Térreo) no modo PCD também bloqueia escadas e usa Elevador H + Rampa PCD 1
      const rotaDescidaPcd = calcularMenorCaminho(dados, 'PAR-2-H202', 'PAR-T-CANTINA', true);
      expect(rotaDescidaPcd.sucesso).toBe(true);
      expect(rotaDescidaPcd.caminho.some((p) => NOS_ESCADA_CONHECIDOS.has(p.id))).toBe(false);
      expect(rotaDescidaPcd.caminho.some((p) => p.id === 'PAR-2-ELEVADOR-H')).toBe(true);
      expect(rotaDescidaPcd.caminho.some((p) => p.id === 'PAR-T-RAMPA-PCD-1')).toBe(true);
    });
  });
});
