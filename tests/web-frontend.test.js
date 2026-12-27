import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import fs from 'node:fs';
import path from 'node:path';
import { Window } from 'happy-dom';
import { planejarRotaCompleta } from '../apps/web/src/routing.js';
import {
  buscarLocalPorChave,
  gerarLinkQR,
  selecionarLocalFocoBloco,
} from '../apps/web/src/url-state.js';
import { extrairChaveQR } from '../apps/web/src/qr-scanner.js';
import { criarControladorUI, escaparHTML } from '../apps/web/src/ui.js';
import { registrarServiceWorker } from '../apps/web/src/pwa.js';

const rootDir = path.resolve(import.meta.dir, '..');
const dataDir = path.join(rootDir, 'apps/web/public/data');
const indexHtml = fs.readFileSync(path.join(rootDir, 'apps/web/index.html'), 'utf8');

function carregarDadosCampusReais() {
  const geoFiles = [
    [0, path.join(dataDir, 'campus_parangaba_p0.geojson')],
    [1, path.join(dataDir, 'campus_parangaba_p1.geojson')],
    [2, path.join(dataDir, 'campus_parangaba_p2.geojson')],
  ];
  const conexoes = JSON.parse(
    fs.readFileSync(path.join(dataDir, 'grafo_parangaba_completo.json'), 'utf8')
  );

  const nosGrafoMap = new Map();
  const catalogoLocais = [];
  const origensQROcultas = [];
  const geometriasCorredor = new Map();

  for (const [andar, filePath] of geoFiles) {
    const fc = JSON.parse(fs.readFileSync(filePath, 'utf8'));
    for (const feat of fc.features) {
      const geom = feat.geometry;
      const props = feat.properties || {};
      if (!geom) {
        continue;
      }

      if (geom.type === 'LineString') {
        const oId = String(props.origem_id || props.source || '').trim();
        const dId = String(props.destino_id || props.target || '').trim();
        if (oId && dId) {
          geometriasCorredor.set(`${oId}->${dId}`, geom.coordinates);
          geometriasCorredor.set(`${dId}->${oId}`, [...geom.coordinates].reverse());
        }
        continue;
      }

      const camada = String(props.camada || '').toLowerCase();
      const id = String(props.ID || props.id || '').trim();
      const rotuloBruto = props['Rótulo'] || props.rotulo || '';
      const nomeBruto = props.Nome || props.nome || rotuloBruto;
      const tipo = String(props.Tipo || props.tipo || '').toLowerCase();
      const bloco = String(props.bloco || '').trim();
      const slugQrcode = String(props.slug_qrcode || '').trim();

      if (
        geom.type !== 'Point' ||
        camada === 'corredores' ||
        camada === 'estruturas' ||
        camada === 'rotulos_blocos' ||
        tipo === 'corredor' ||
        tipo === 'rotulo_bloco' ||
        tipo === 'bloco' ||
        !nomeBruto ||
        /^corredor/i.test(String(nomeBruto).trim())
      ) {
        continue;
      }

      const rotulo =
        id === 'PAR-T-PORTARIA' ? 'Entrada Principal' : String(rotuloBruto || nomeBruto).trim();
      const nome =
        id === 'PAR-T-PORTARIA' ? 'Entrada Principal (Catracas)' : String(nomeBruto).trim();
      const no = {
        id,
        camada,
        bloco,
        slugQrcode,
        slug_qrcode: slugQrcode,
        rotulo,
        nome,
        tipo,
        andar,
        pavimento: andar,
        acessivel_pcd: props.acessivel_pcd !== false,
        coord: geom.coordinates,
        buscaNormalizada: `${rotulo} ${nome} ${tipo} bloco ${bloco}`
          .toLowerCase()
          .normalize('NFD')
          .replace(/[\u0300-\u036f]/g, ''),
      };

      if (!nosGrafoMap.has(id)) {
        nosGrafoMap.set(id, no);
      }

      const ehJuncao =
        tipo === 'intersecao' ||
        /junc/i.test(id) ||
        /<->/.test(String(rotuloBruto)) ||
        /^jun[cç][aã]o/i.test(nome);

      if (ehJuncao) {
        if (slugQrcode) {
          origensQROcultas.push(no);
        }
        continue;
      }

      catalogoLocais.push(no);
    }
  }

  return {
    grafoCampus: { pontos: Array.from(nosGrafoMap.values()), conexoes },
    nosGrafoMap,
    catalogoLocais,
    origensQROcultas,
    geometriasCorredor,
    entradaPrincipal: nosGrafoMap.get('PAR-T-PORTARIA'),
  };
}

describe('Frontend Real — Roteamento Multi-Etapas, Segurança XSS, QR/URL e UI', () => {
  const dadosReais = carregarDadosCampusReais();

  describe('1. Orquestrador Multi-Etapas & Bloqueio PCD Estrito (routing.js)', () => {
    it('deve traçar rota entre alas isoladas (Mercadinho 1º -> H103 1º) em 3 etapas descendo ao Térreo sem escadas', () => {
      const origem = dadosReais.nosGrafoMap.get('PAR-1-MERCADO');
      const destino = dadosReais.nosGrafoMap.get('PAR-1-H103');
      const rota = planejarRotaCompleta({
        origem,
        destino,
        modoPCD: false,
        grafoCampus: dadosReais.grafoCampus,
        geometriasCorredor: dadosReais.geometriasCorredor,
      });

      expect(rota.sucesso).toBe(true);
      expect(rota.etapas.map((e) => e.andar)).toEqual([1, 0, 1]);
      expect(rota.metros).toBe(88);
      expect(rota.etapas.every((e) => e.coords.length >= 2)).toBe(true);
      expect(rota.transicoes.every((t) => t.acessivelPCD)).toBe(true);
      expect(rota.etapas[2].ehFinal).toBe(true);
    });

    it('deve diferenciar rota padrão (3 etapas) e rota PCD (4 etapas sem escadas) de PAR-1-MERCADO até PAR-2-H202', () => {
      const origem = dadosReais.nosGrafoMap.get('PAR-1-MERCADO');
      const destino = dadosReais.nosGrafoMap.get('PAR-2-H202');

      const rotaPadrao = planejarRotaCompleta({
        origem,
        destino,
        modoPCD: false,
        grafoCampus: dadosReais.grafoCampus,
        geometriasCorredor: dadosReais.geometriasCorredor,
      });
      expect(rotaPadrao.sucesso).toBe(true);
      expect(rotaPadrao.etapas.map((e) => e.andar)).toEqual([1, 0, 2]);
      expect(rotaPadrao.metros).toBe(92);

      const rotaPCD = planejarRotaCompleta({
        origem,
        destino,
        modoPCD: true,
        grafoCampus: dadosReais.grafoCampus,
        geometriasCorredor: dadosReais.geometriasCorredor,
      });
      expect(rotaPCD.sucesso).toBe(true);
      expect(rotaPCD.modoPCD).toBe(true);
      expect(rotaPCD.etapas.map((e) => e.andar)).toEqual([1, 0, 1, 2]);
      expect(rotaPCD.metros).toBe(135);
      expect(rotaPCD.transicoes.every((t) => t.acessivelPCD && t.tipo !== 'escada')).toBe(true);
    });

    it('deve bloquear rigorosamente sem fallback quando só houver escada disponível no modo PCD', () => {
      const escadaDestino = dadosReais.nosGrafoMap.get('PAR-1-ESCADA-CENTRAL');
      const resRealEscada = planejarRotaCompleta({
        origem: dadosReais.entradaPrincipal,
        destino: escadaDestino,
        modoPCD: true,
        grafoCampus: dadosReais.grafoCampus,
      });
      expect(resRealEscada.sucesso).toBe(false);
      expect(resRealEscada.codigoErro).toBe('SEM_ROTA_PCD');

      const grafoSomenteEscada = {
        pontos: [
          {
            id: 'A',
            nome: 'Sala Térreo',
            andar: 0,
            tipo: 'sala',
            acessivel_pcd: true,
            coord: [0, 0],
          },
          {
            id: 'ESC-0',
            nome: 'Escada',
            andar: 0,
            tipo: 'escada',
            acessivel_pcd: false,
            coord: [1, 0],
          },
          {
            id: 'ESC-1',
            nome: 'Escada 1º',
            andar: 1,
            tipo: 'escada',
            acessivel_pcd: false,
            coord: [1, 0],
          },
          { id: 'B', nome: 'Sala 1º', andar: 1, tipo: 'sala', acessivel_pcd: true, coord: [2, 0] },
        ],
        conexoes: [
          { origem: 'A', destino: 'ESC-0', distancia: 10, pcd: false, acessivel: false },
          {
            origem: 'ESC-0',
            destino: 'ESC-1',
            distancia: 5,
            pcd: false,
            acessivel: false,
            transicao_andar: true,
          },
          { origem: 'ESC-1', destino: 'B', distancia: 10, pcd: false, acessivel: false },
        ],
      };

      const resMock = planejarRotaCompleta({
        origem: grafoSomenteEscada.pontos[0],
        destino: grafoSomenteEscada.pontos[3],
        modoPCD: true,
        grafoCampus: grafoSomenteEscada,
      });
      expect(resMock.sucesso).toBe(false);
      expect(resMock.codigoErro).toBe('SEM_ROTA_PCD');
      expect(resMock.etapas).toEqual([]);
    });

    it('deve usar "Entrada Principal" nas instruções mesmo se receber objeto legado com rótulo bruto', () => {
      const rota = planejarRotaCompleta({
        origem: { ...dadosReais.entradaPrincipal, rotulo: 'ENTRADA (QR Code)' },
        destino: dadosReais.nosGrafoMap.get('PAR-T-NAE'),
        modoPCD: true,
        grafoCampus: dadosReais.grafoCampus,
        geometriasCorredor: dadosReais.geometriasCorredor,
      });
      expect(rota.sucesso).toBe(true);
      expect(rota.etapas[0].detalhe).toContain('Entrada Principal');
      expect(rota.etapas[0].detalhe).not.toContain('ENTRADA (QR Code)');
    });
  });

  describe('2. Resolução de URL, QR Code e Foco de Blocos (url-state.js & qr-scanner.js)', () => {
    it('deve resolver destino=portaria_principal mesmo quando a origem é outra sala e resolver origens QR ocultas', () => {
      const fontes = {
        catalogoLocais: dadosReais.catalogoLocais,
        origensQROcultas: dadosReais.origensQROcultas,
        nosGrafo: dadosReais.grafoCampus.pontos,
        entradaPrincipal: dadosReais.entradaPrincipal,
      };

      const destPortaria = buscarLocalPorChave('portaria_principal', fontes);
      expect(destPortaria?.id).toBe('PAR-T-PORTARIA');

      const destEntradaLegado = buscarLocalPorChave('ENTRADA', fontes);
      expect(destEntradaLegado?.id).toBe('PAR-T-PORTARIA');

      const pracaCentral = buscarLocalPorChave('praca_central', fontes);
      expect(pracaCentral?.id).toBe('PAR-T-PRACA-CENTRAL');

      const pilarF = buscarLocalPorChave('pilar_bloco_f', fontes);
      expect(pilarF?.id).toBe('PAR-T-PILAR-F');
    });

    it('deve focar Bloco A exclusivamente na sala PAR-T-NAE e nunca na Escada NAE', () => {
      const focado = selecionarLocalFocoBloco(
        { id: 'bloco-a', andarFoco: 0, termoFoco: 'nae', idFoco: 'PAR-T-NAE' },
        dadosReais.catalogoLocais
      );
      expect(focado?.id).toBe('PAR-T-NAE');
      expect(focado?.camada).toBe('rotulos_salas');

      const semIdExplicit = selecionarLocalFocoBloco(
        { id: 'bloco-a', andarFoco: 0, termoFoco: 'nae' },
        dadosReais.catalogoLocais
      );
      expect(semIdExplicit?.id).toBe('PAR-T-NAE');
      expect(semIdExplicit?.camada).toBe('rotulos_salas');
    });

    it('deve gerar URL QR canônica preservando slugQrcode e pcd=1 sem duplicar campus ou loc', () => {
      const link = gerarLinkQR({
        baseHref: 'https://tour.estacio.br/?campus=antigo&loc=ENTRADA&extra=1',
        polo: 'parangaba',
        origem: dadosReais.origensQROcultas.find((o) => o.slugQrcode === 'praca_central'),
        destino: dadosReais.entradaPrincipal,
        modoPCD: true,
      });

      const parsed = new URL(link);
      expect(parsed.searchParams.get('polo')).toBe('parangaba');
      expect(parsed.searchParams.get('origem')).toBe('praca_central');
      expect(parsed.searchParams.get('destino')).toBe('portaria_principal');
      expect(parsed.searchParams.get('pcd')).toBe('1');
      expect(parsed.searchParams.has('campus')).toBe(false);
      expect(parsed.searchParams.has('loc')).toBe(false);
    });

    it('deve extrair chaves de URLs QR completas e slugs diretos corretamente', () => {
      expect(extrairChaveQR('https://campus.ltd/?polo=parangaba&origem=praca_central&pcd=1')).toBe(
        'praca_central'
      );
      expect(extrairChaveQR('?loc=pilar_bloco_f')).toBe('pilar_bloco_f');
      expect(extrairChaveQR('portaria_principal')).toBe('portaria_principal');
      expect(extrairChaveQR('   ')).toBe('');
      expect(extrairChaveQR('javascript:alert(1)')).toBe('');
      expect(extrairChaveQR('<script>alert(1)</script>')).toBe('');
      expect(extrairChaveQR('a'.repeat(600))).toBe('');
    });

    it('deve resistir a entradas nulas/malformadas sem lançar exceções', () => {
      expect(buscarLocalPorChave('nae', null)).toBeNull();
      expect(buscarLocalPorChave(null, { catalogoLocais: dadosReais.catalogoLocais })).toBeNull();
      expect(
        selecionarLocalFocoBloco(
          { id: 'bloco-a', andarFoco: 0, termoFoco: '' },
          dadosReais.catalogoLocais
        )
      ).toBeNull();
      expect(
        gerarLinkQR({
          baseHref: 'not-a-url',
          polo: 'parangaba',
          origem: dadosReais.entradaPrincipal,
        })
      ).toContain('origem=portaria_principal');

      const rotaComNullNoGrafo = planejarRotaCompleta({
        origem: 'PAR-T-PORTARIA',
        destino: 'PAR-T-NAE',
        grafoCampus: {
          pontos: [null, ...dadosReais.grafoCampus.pontos],
          conexoes: dadosReais.grafoCampus.conexoes,
        },
      });
      expect(rotaComNullNoGrafo.sucesso).toBe(true);
      expect(rotaComNullNoGrafo.origem['0']).toBeUndefined();
    });
  });

  describe('3. Segurança DOM (Zero innerHTML) e Fluxos de Interface (ui.js + happy-dom)', () => {
    let domWindow;
    let prevGlobals;

    beforeEach(() => {
      domWindow = new Window({ url: 'https://tour.estacio.local/' });
      domWindow.document.write(indexHtml);
      prevGlobals = {
        window: globalThis.window,
        document: globalThis.document,
        navigator: globalThis.navigator,
        localStorage: globalThis.localStorage,
        requestAnimationFrame: globalThis.requestAnimationFrame,
        HTMLElement: globalThis.HTMLElement,
      };

      globalThis.window = domWindow;
      globalThis.document = domWindow.document;
      globalThis.navigator = domWindow.navigator;
      globalThis.localStorage = domWindow.localStorage;
      globalThis.HTMLElement = domWindow.HTMLElement;
      globalThis.requestAnimationFrame = (cb) => {
        cb(Date.now());
        return 1;
      };
    });

    afterEach(() => {
      Object.entries(prevGlobals).forEach(([k, v]) => {
        if (v === undefined) {
          delete globalThis[k];
        } else {
          globalThis[k] = v;
        }
      });
      domWindow.close();
    });

    it('ui.js não deve conter innerHTML no código-fonte e escaparHTML deve neutralizar <-> e XSS', () => {
      const uiSource = fs.readFileSync(path.join(rootDir, 'apps/web/src/ui.js'), 'utf8');
      expect(uiSource).not.toMatch(/\.innerHTML\b/);

      expect(escaparHTML('<->')).toBe('&lt;-&gt;');
      expect(escaparHTML('<script>alert("xss")</script>')).toBe(
        '&lt;script&gt;alert(&quot;xss&quot;)&lt;/script&gt;'
      );
    });

    it('deve sincronizar origens QR ocultas sem duplicar Entrada Principal e renderizar payloads <script>/<-> de forma literal', () => {
      const malicioso = {
        id: 'PAR-T-XSS',
        camada: 'rotulos_salas',
        bloco: 'A',
        rotulo: 'Sala <-> <img src=x onerror=alert(1)>',
        nome: '<script>window.__xss=1</script> Teste <-> Bloco A',
        tipo: 'sala',
        andar: 0,
        acessivel_pcd: true,
        coord: [0, 0],
        buscaNormalizada: 'sala xss teste bloco a',
      };

      let origemAtual = dadosReais.entradaPrincipal;
      let rotaAtiva = null;

      const ui = criarControladorUI({
        catalogoLocais: [...dadosReais.catalogoLocais, malicioso],
        origensQROcultas: dadosReais.origensQROcultas,
        getEstado: () => ({
          campusAtual: { id: 'parangaba', nome: 'Estácio Parangaba', andares: [], blocos: [] },
          andarAtual: 0,
          origemAtual,
          destinoSelecionado: null,
          rotaAtiva,
          etapaAtivaIdx: 0,
        }),
        onTrocarCampus: () => {},
        onDefinirOrigem: (loc) => {
          origemAtual = loc;
        },
        onSelecionarAndar: () => {},
        onTracarRota: () => {},
        onProximaEtapa: () => {},
        onEtapaAnterior: () => {},
        onIrParaCoordenacao: () => {},
        onLimparRota: () => {
          rotaAtiva = null;
        },
        onAlterarTema: () => {},
      });

      ui.atualizarSelectOrigem();
      const selectEl = globalThis.document.getElementById('origin-select');
      const entradas = Array.from(selectEl.options).filter((o) =>
        /entrada principal/i.test(o.textContent)
      );
      expect(entradas.length).toBe(1);

      const praca = dadosReais.origensQROcultas.find((o) => o.slugQrcode === 'praca_central');
      ui.setSelectOrigem(praca);
      expect(selectEl.value).toBe('PAR-T-PRACA-CENTRAL');
      expect(selectEl.selectedOptions[0].textContent).toContain('PRAÇA');

      globalThis.document.getElementById('btn-open-search').click();
      const inputBusca = globalThis.document.getElementById('search-query-input');
      inputBusca.value = 'xss';
      inputBusca.dispatchEvent(new domWindow.Event('input'));

      const resultados = globalThis.document.getElementById('search-results-list');
      expect(resultados.querySelectorAll('script').length).toBe(0);
      expect(resultados.querySelectorAll('img').length).toBe(0);
      expect(resultados.textContent).toContain('Sala <-> <img src=x onerror=alert(1)>');
    });

    it('deve controlar abertura de blocos em tela inteira, erro PCD e cadência 1ª/3ª rota do feedback', () => {
      let origemAtual = dadosReais.entradaPrincipal;
      let rotaAtiva = null;
      let foiParaCoord = false;

      const ui = criarControladorUI({
        catalogoLocais: dadosReais.catalogoLocais,
        origensQROcultas: dadosReais.origensQROcultas,
        getEstado: () => ({
          campusAtual: {
            id: 'parangaba',
            nome: 'Estácio Parangaba',
            andares: [{ id: 0, label: 'Térreo' }],
            blocos: [
              {
                id: 'bloco-a',
                codigo: 'A',
                nome: 'Bloco A',
                badge: 'T · 1º',
                descricao: 'NAE',
                andarFoco: 0,
              },
            ],
          },
          andarAtual: 0,
          origemAtual,
          destinoSelecionado: null,
          rotaAtiva,
          etapaAtivaIdx: 0,
        }),
        onTrocarCampus: () => {},
        onDefinirOrigem: (loc) => {
          origemAtual = loc;
        },
        onSelecionarAndar: () => {},
        onTracarRota: () => {},
        onProximaEtapa: () => {},
        onEtapaAnterior: () => {},
        onIrParaCoordenacao: () => {
          foiParaCoord = true;
        },
        onLimparRota: () => {
          rotaAtiva = null;
        },
        onAlterarTema: () => {},
      });

      ui.configurarCampusNaUI({
        id: 'parangaba',
        nome: 'Estácio Parangaba',
        andares: [{ id: 0, label: 'Térreo' }],
        blocos: [
          {
            id: 'bloco-a',
            codigo: 'A',
            nome: 'Bloco A',
            badge: 'T · 1º',
            descricao: 'NAE',
            andarFoco: 0,
          },
        ],
      });

      const blockPage = globalThis.document.getElementById('block-sheet-backdrop');
      expect(blockPage.hidden).toBe(true);
      globalThis.document.querySelector('#blocks-grid .block-card').click();
      expect(blockPage.hidden).toBe(false);
      expect(globalThis.document.getElementById('block-sheet-badge').textContent).toBe('T · 1º');
      globalThis.document.getElementById('btn-close-block-sheet').click();
      expect(blockPage.hidden).toBe(true);

      ui.exibirErroRotaNaUI({
        sucesso: false,
        codigoErro: 'SEM_ROTA_PCD',
        mensagemErro: 'Sem rota acessível.',
      });
      expect(globalThis.document.getElementById('map-error-card').hidden).toBe(false);
      const botoesErro = Array.from(
        globalThis.document.querySelectorAll('#route-error-actions button')
      );
      expect(botoesErro.map((b) => b.textContent)).toEqual(['Ir até a Coordenação', 'Cancelar']);
      botoesErro[0].click();
      expect(foiParaCoord).toBe(true);

      const feedbackModal = globalThis.document.getElementById('feedback-modal');
      const coord = dadosReais.nosGrafoMap.get('PAR-T-COORD');

      ui.notificarRotaFinalizada(coord);
      expect(feedbackModal.hidden).toBe(false);
      globalThis.document.getElementById('btn-cancel-feedback').click();
      expect(feedbackModal.hidden).toBe(true);

      ui.notificarRotaFinalizada(coord);
      expect(feedbackModal.hidden).toBe(true);

      ui.notificarRotaFinalizada(coord);
      expect(feedbackModal.hidden).toBe(false);
      globalThis.document.getElementById('btn-submit-feedback').click();
      expect(feedbackModal.hidden).toBe(true);

      ui.notificarRotaFinalizada(coord);
      ui.notificarRotaFinalizada(coord);
      expect(feedbackModal.hidden).toBe(true);
    });
  });

  describe('4. Registro PWA Offline-First (pwa.js)', () => {
    it('deve registrar /sw.js apenas em produção quando serviceWorker estiver disponível e falhar com segurança', async () => {
      const chamadas = [];
      const navMock = {
        serviceWorker: {
          register: async (url, opts) => {
            chamadas.push({ url, opts });
            return { scope: opts.scope };
          },
        },
      };

      expect(await registrarServiceWorker({ navigatorObj: navMock, isProd: false })).toBeNull();
      expect(chamadas.length).toBe(0);

      const reg = await registrarServiceWorker({ navigatorObj: navMock, isProd: true });
      expect(reg).toEqual({ scope: '/' });
      expect(chamadas).toEqual([{ url: '/sw.js', opts: { scope: '/' } }]);

      const navErro = {
        serviceWorker: {
          register: async () => {
            throw new Error('SW bloqueado');
          },
        },
      };
      expect(await registrarServiceWorker({ navigatorObj: navErro, isProd: true })).toBeNull();
    });
  });
});
