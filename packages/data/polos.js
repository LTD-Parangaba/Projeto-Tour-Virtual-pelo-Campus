import path from 'path';

const SLUG_POLO_REGEX = /^[a-z0-9_-]+$/;

const PRESETS_POLOS = Object.freeze({
  parangaba: Object.freeze({
    camadasDir: path.resolve(import.meta.dir, 'camadas-geolibre'),
    outputDir: path.resolve(import.meta.dir, '../../apps/web/public/data'),
    noPortariaPrincipal: 'PAR-T-PORTARIA',
    nosTransicaoVertical: new Set([
      'PAR-T-ESCADA-F',
      'PAR-1-ESCADA-CENTRAL',
      'PAR-2-ESCADA-CENTRAL',
      'PAR-T-RAMPA-F',
      'PAR-1-RAMPA-F',
      'PAR-2-RAMPA-F',
      'PAR-T-RAMPA-PCD-1',
      'PAR-1-RAMPA-PCD-1',
      'PAR-T-ELEVADOR-SECRETARIA',
      'PAR-1-ELEVADOR-SEC',
      'PAR-T-ESCADA-SECRETARIA',
      'PAR-1-ESCADA-SEC',
      'PAR-1-ELEVADOR-H',
      'PAR-2-ELEVADOR-H',
    ]),
    aliasesNosLegados: Object.freeze({
      'PAR-T-S102': 'PAR-T-PILAR-F',
    }),
  }),
});

/**
 * Valida o identificador normalizado (slug) de um polo do campus.
 *
 * @param {string} slug Identificador do polo (ex: 'parangaba', 'via_corpvs')
 * @returns {string} Slug validado em letras minúsculas
 */
export function validarSlugPolo(slug) {
  if (typeof slug !== 'string') {
    throw new Error('Slug de polo inválido: informe uma string não vazia.');
  }

  const normalizado = slug.trim().toLowerCase();
  if (!normalizado || !SLUG_POLO_REGEX.test(normalizado)) {
    throw new Error(
      `Slug de polo inválido "${slug}": utilize apenas letras minúsculas, dígitos, "-" ou "_".`
    );
  }

  return normalizado;
}

/**
 * Extrai os parâmetros de linha de comando e variáveis de ambiente para seleção de polo.
 * Suporta `--polo=<slug>`, `--polo <slug>`, `POLO=<slug>` e overrides de diretórios.
 *
 * @param {Array<string>} [argv=process.argv.slice(2)] Argumentos CLI
 * @param {Record<string, string | undefined>} [env=process.env] Variáveis de ambiente
 * @returns {{ polo: string, camadasDir?: string, outputDir?: string }} Opções extraídas
 */
export function parseCliPolo(argv = process.argv.slice(2), env = process.env) {
  let poloBruto = env?.POLO || 'parangaba';
  let camadasDir;
  let outputDir;

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg.startsWith('--polo=')) {
      poloBruto = arg.slice('--polo='.length);
    } else if (arg === '--polo' && i + 1 < argv.length) {
      poloBruto = argv[i + 1];
      i += 1;
    } else if (arg.startsWith('--camadas-dir=')) {
      camadasDir = path.resolve(arg.slice('--camadas-dir='.length));
    } else if (arg === '--camadas-dir' && i + 1 < argv.length) {
      camadasDir = path.resolve(argv[i + 1]);
      i += 1;
    } else if (arg.startsWith('--output-dir=')) {
      outputDir = path.resolve(arg.slice('--output-dir='.length));
    } else if (arg === '--output-dir' && i + 1 < argv.length) {
      outputDir = path.resolve(argv[i + 1]);
      i += 1;
    }
  }

  return {
    polo: validarSlugPolo(poloBruto),
    ...(camadasDir ? { camadasDir } : {}),
    ...(outputDir ? { outputDir } : {}),
  };
}

/**
 * Resolve diretórios, nomes de arquivos de saída e metadados de pipeline para um polo.
 * Mantém Parangaba nos caminhos raiz para retrocompatibilidade com CI/testes e isola
 * novos polos automaticamente em subpastas `<polo>/`.
 *
 * @param {string} [slug='parangaba'] Identificador do polo
 * @param {object} [overrides={}] Sobrescritas opcionais de caminhos/opções
 * @returns {object} Configuração completa de ingestão e exportação do polo
 */
export function resolverConfigPolo(slug = 'parangaba', overrides = {}) {
  const polo = validarSlugPolo(slug);
  const preset = PRESETS_POLOS[polo];

  const camadasDir =
    overrides.camadasDir ||
    (preset ? preset.camadasDir : path.resolve(import.meta.dir, 'camadas-geolibre', polo));

  const outputDir =
    overrides.outputDir ||
    (preset ? preset.outputDir : path.resolve(import.meta.dir, '../../apps/web/public/data', polo));

  return {
    slug: polo,
    camadasDir,
    outputDir,
    noPortariaPrincipal:
      overrides.noPortariaPrincipal !== undefined
        ? overrides.noPortariaPrincipal
        : preset
          ? preset.noPortariaPrincipal
          : null,
    nosTransicaoVertical:
      overrides.nosTransicaoVertical || (preset ? preset.nosTransicaoVertical : new Set()),
    aliasesNosLegados: overrides.aliasesNosLegados || (preset ? preset.aliasesNosLegados : {}),
    arquivosSaida: {
      geojsonPorPavimento: (pavimento) => `campus_${polo}_p${pavimento}.geojson`,
      grafoP0: `grafo_${polo}_p0.json`,
      grafoCompleto: `grafo_${polo}_completo.json`,
      rotulosBlocos: '09_rotulos_blocos.geojson',
    },
  };
}
