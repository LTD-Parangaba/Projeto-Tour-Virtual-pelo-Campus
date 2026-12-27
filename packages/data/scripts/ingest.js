import fs from 'fs';
import path from 'path';
import pg from 'pg';
import { parseCliPolo, resolverConfigPolo } from '../polos.js';

const { Client } = pg;

const CONNECTION_STRING =
  process.env.DATABASE_URL ||
  'postgresql://ltd_admin:ltd_parangaba_dev@localhost:5432/ltd_tour_campus';

const CAMADAS_NOS = [
  '03_entradas_acessos.geojson',
  '04_rotulos_salas.geojson',
  '06_salas_1_andar.geojson',
  '08_salas_2_andar.geojson',
];

const CAMADAS_ARESTAS = [
  '02_corredores_centerlines.geojson',
  '05_corredores_1_andar.geojson',
  '07_corredores_2_andar.geojson',
];

const CAMADAS_AREAS = [
  '00_base_campus.geojson',
  '01_estruturas_blocos.geojson',
  '10_areas_salas.geojson',
];

function normalizarIdNo(id, aliases = {}) {
  return aliases[id] || id;
}

function lerFeaturesSeExistir(dir, nomeArquivo) {
  const caminho = path.join(dir, nomeArquivo);
  if (!fs.existsSync(caminho)) {
    return [];
  }
  const conteudo = JSON.parse(fs.readFileSync(caminho, 'utf8'));
  return conteudo.features || [];
}

/**
 * Executa a ingestão transacional das camadas GeoJSON de um polo específico no PostGIS,
 * preservando integralmente os registros pertencentes aos demais polos.
 *
 * @param {object} client Cliente PostgreSQL conectado (pg.Client)
 * @param {object} config Configuração do polo obtida via `resolverConfigPolo`
 * @returns {Promise<{ polo: string, totalNos: number, totalArestas: number, totalAreas: number }>} Totais inseridos
 */
export async function ingerirPolo(client, config) {
  const {
    slug: polo,
    camadasDir,
    noPortariaPrincipal,
    nosTransicaoVertical,
    aliasesNosLegados,
  } = config;

  if (!fs.existsSync(camadasDir)) {
    throw new Error(`Diretório de camadas não encontrado para o polo "${polo}": ${camadasDir}`);
  }

  // Segurança ACID: transação atômica escopada exclusivamente ao polo atual
  await client.query('BEGIN;');

  try {
    await client.query('DELETE FROM campus_arestas WHERE polo = $1;', [polo]);
    await client.query('DELETE FROM campus_areas_salas WHERE polo = $1;', [polo]);
    await client.query('DELETE FROM campus_nos WHERE polo = $1;', [polo]);

    // 1. Ingerir todas as camadas de Nós (Pontos)
    let totalNos = 0;
    for (const arquivo of CAMADAS_NOS) {
      const features = lerFeaturesSeExistir(camadasDir, arquivo);
      for (const f of features) {
        const p = f.properties || {};
        const id = p.id || f.id;
        const nome = p.nome || p.rotulo || id;
        const rotulo = p.rotulo || p.nome || id;
        const slugQrcode = p.slug_qrcode || null;
        const tipo = p.tipo || 'sala';
        const pavimento = Number(p.pavimento ?? 0);
        const acessivelPcd = Boolean(p.acessivel_pcd ?? p.permite_pcd ?? true);

        await client.query(
          `
          INSERT INTO campus_nos (id, polo, bloco, nome, rotulo, slug_qrcode, tipo, pavimento, acessivel_pcd, geom)
          VALUES (
            $1, $2, $3, $4, $5, $6, $7, $8, $9,
            ST_SetSRID(ST_GeomFromGeoJSON($10), 4326)
          )
          ON CONFLICT (polo, id) DO UPDATE SET
            bloco = EXCLUDED.bloco,
            nome = EXCLUDED.nome,
            rotulo = EXCLUDED.rotulo,
            slug_qrcode = EXCLUDED.slug_qrcode,
            tipo = EXCLUDED.tipo,
            pavimento = EXCLUDED.pavimento,
            acessivel_pcd = EXCLUDED.acessivel_pcd,
            geom = EXCLUDED.geom;
        `,
          [
            id,
            polo,
            p.bloco || null,
            nome,
            rotulo,
            slugQrcode,
            tipo,
            pavimento,
            acessivelPcd,
            JSON.stringify(f.geometry),
          ]
        );
        totalNos += 1;
      }
    }

    // 2. Ingerir todas as camadas de Corredores / Arestas (Linhas)
    let totalArestas = 0;
    for (const arquivo of CAMADAS_ARESTAS) {
      const features = lerFeaturesSeExistir(camadasDir, arquivo);
      for (const f of features) {
        const p = f.properties || {};
        const id = p.id || f.id;
        const origemId = normalizarIdNo(p.origem_id || p.source, aliasesNosLegados);
        const destinoId = normalizarIdNo(p.destino_id || p.target, aliasesNosLegados);
        const pavimento = Number(p.pavimento ?? 0);
        const transicaoAndar = Boolean(
          p.transicao_andar ??
          (pavimento > 0 &&
            (nosTransicaoVertical.has(origemId) || nosTransicaoVertical.has(destinoId)))
        );
        const permitePcd = Boolean(p.permite_pcd ?? p.acessivel_pcd ?? true);
        const tipoPassagem = p.tipo_passagem || null;
        const pesoManual = p.weight ? Number(p.weight) : null;

        await client.query(
          `
          INSERT INTO campus_arestas (
            id, polo, origem_id, destino_id, nome, bloco, pavimento,
            transicao_andar, bidirecional, permite_pcd, tipo_passagem, comprimento_metros, geom
          )
          VALUES (
            $1, $2, $3, $4, $5, $6, $7,
            $8, true, $9, $10,
            GREATEST(
              COALESCE($11::numeric, ROUND(ST_Length(ST_SetSRID(ST_GeomFromGeoJSON($12), 4326)::geography)::numeric, 2)),
              CASE WHEN $8 = true THEN 4.00 ELSE 0.10 END
            ),
            ST_SetSRID(ST_GeomFromGeoJSON($12), 4326)
          );
        `,
          [
            id,
            polo,
            origemId,
            destinoId,
            p.nome || null,
            p.bloco || null,
            pavimento,
            transicaoAndar,
            permitePcd,
            tipoPassagem,
            pesoManual,
            JSON.stringify(f.geometry),
          ]
        );
        totalArestas += 1;
      }
    }

    // 2.1 Conexão por Vértice Compartilhado (intra-polo)
    const resVerticeCompartilhado = await client.query(
      `
      WITH segmentos_isolados AS (
        SELECT
          a.id AS aresta_id,
          a.destino_id AS no_id,
          a.geom,
          a.pavimento,
          a.permite_pcd,
          n.rotulo,
          n.bloco,
          n.geom AS no_geom
        FROM campus_arestas a
        JOIN campus_nos n ON n.id = a.destino_id AND n.polo = a.polo
        WHERE a.polo = $1
          AND NOT EXISTS (
            SELECT 1 FROM campus_arestas e2
            WHERE e2.polo = $1
              AND e2.id <> a.id
              AND (e2.origem_id = a.destino_id OR e2.destino_id = a.destino_id)
          )
          AND NOT EXISTS (
            SELECT 1 FROM campus_arestas e3
            WHERE e3.polo = $1
              AND e3.id <> a.id
              AND (e3.origem_id = a.origem_id OR e3.destino_id = a.origem_id)
          )
      )
      INSERT INTO campus_arestas (
        id, polo, origem_id, destino_id, nome, bloco, pavimento,
        transicao_andar, bidirecional, permite_pcd, comprimento_metros, geom
      )
      SELECT DISTINCT ON (s.no_id, alvo.origem_id)
        'AUTO-VERTICE-' || s.no_id || '-' || alvo.origem_id AS id,
        $1,
        s.no_id AS origem_id,
        alvo.origem_id AS destino_id,
        'Conexão ' || COALESCE(s.rotulo, s.no_id) || ' <-> ' || alvo.origem_id AS nome,
        s.bloco,
        s.pavimento,
        false,
        true,
        (s.permite_pcd AND alvo.permite_pcd) AS permite_pcd,
        GREATEST(ROUND(ST_Distance(s.no_geom::geography, no_alvo.geom::geography)::numeric, 2), 0.10) AS comprimento_metros,
        ST_MakeLine(s.no_geom, no_alvo.geom) AS geom
      FROM segmentos_isolados s
      JOIN campus_arestas alvo
        ON alvo.polo = $1
        AND alvo.id <> s.aresta_id
        AND alvo.pavimento = s.pavimento
        AND ST_Intersects(ST_Points(s.geom), ST_Points(alvo.geom))
      JOIN campus_nos no_alvo ON no_alvo.id = alvo.origem_id AND no_alvo.polo = $1
      WHERE s.no_id <> alvo.origem_id
      ON CONFLICT (polo, id) DO NOTHING;
    `,
      [polo]
    );
    totalArestas += resVerticeCompartilhado.rowCount || 0;

    // 2.2 Auto-ancoragem topológica via PostGIS (intra-polo)
    const resSnap = await client.query(
      `
      WITH nos_orfaos AS (
        SELECT n.id, n.rotulo, n.bloco, n.pavimento, n.acessivel_pcd, n.geom
        FROM campus_nos n
        WHERE n.polo = $1
          AND NOT EXISTS (
            SELECT 1 FROM campus_arestas e
            WHERE e.polo = $1 AND (e.origem_id = n.id OR e.destino_id = n.id)
          )
      ),
      conexoes_snap AS (
        SELECT
          'AUTO-SNAP-' || n.id || '-ORIG-' || a.id AS id,
          n.id AS origem_id,
          a.origem_id AS destino_id,
          'Conexão ' || COALESCE(n.rotulo, n.id) || ' <-> ' || a.origem_id AS nome,
          n.bloco,
          n.pavimento,
          (n.acessivel_pcd AND a.permite_pcd) AS permite_pcd,
          GREATEST(ROUND(ST_Distance(n.geom::geography, no_orig.geom::geography)::numeric, 2), 0.10) AS metros,
          ST_MakeLine(n.geom, no_orig.geom) AS geom
        FROM nos_orfaos n
        JOIN campus_arestas a
          ON a.polo = $1
          AND a.pavimento = n.pavimento
          AND ST_DWithin(n.geom::geography, a.geom::geography, 1.0)
        JOIN campus_nos no_orig ON no_orig.id = a.origem_id AND no_orig.polo = $1
        WHERE n.id <> a.origem_id

        UNION ALL

        SELECT
          'AUTO-SNAP-' || n.id || '-DEST-' || a.id AS id,
          n.id AS origem_id,
          a.destino_id AS destino_id,
          'Conexão ' || COALESCE(n.rotulo, n.id) || ' <-> ' || a.destino_id AS nome,
          n.bloco,
          n.pavimento,
          (n.acessivel_pcd AND a.permite_pcd) AS permite_pcd,
          GREATEST(ROUND(ST_Distance(n.geom::geography, no_dest.geom::geography)::numeric, 2), 0.10) AS metros,
          ST_MakeLine(n.geom, no_dest.geom) AS geom
        FROM nos_orfaos n
        JOIN campus_arestas a
          ON a.polo = $1
          AND a.pavimento = n.pavimento
          AND ST_DWithin(n.geom::geography, a.geom::geography, 1.0)
        JOIN campus_nos no_dest ON no_dest.id = a.destino_id AND no_dest.polo = $1
        WHERE n.id <> a.destino_id
      )
      INSERT INTO campus_arestas (
        id, polo, origem_id, destino_id, nome, bloco, pavimento,
        transicao_andar, bidirecional, permite_pcd, comprimento_metros, geom
      )
      SELECT
        id, $1, origem_id, destino_id, nome, bloco, pavimento,
        false, true, permite_pcd, metros, geom
      FROM conexoes_snap
      ON CONFLICT (polo, id) DO NOTHING;
    `,
      [polo]
    );
    totalArestas += resSnap.rowCount || 0;

    // 2.3 Ancoragem de acessos externos ao acesso principal do próprio polo (se houver)
    const resSnapExterno = await client.query(
      `
      WITH portaria_polo AS (
        SELECT id, pavimento, acessivel_pcd, geom
        FROM campus_nos
        WHERE polo = $1
          AND (
            ($2::text IS NOT NULL AND id = $2)
            OR ($2::text IS NULL AND slug_qrcode = 'portaria_principal')
          )
        LIMIT 1
      ),
      nos_externos_orfaos AS (
        SELECT n.id, n.rotulo, n.bloco, n.pavimento, n.acessivel_pcd, n.geom
        FROM campus_nos n
        WHERE n.polo = $1
          AND NOT EXISTS (
            SELECT 1 FROM campus_arestas e
            WHERE e.polo = $1 AND (e.origem_id = n.id OR e.destino_id = n.id)
          )
      )
      INSERT INTO campus_arestas (
        id, polo, origem_id, destino_id, nome, bloco, pavimento,
        transicao_andar, bidirecional, permite_pcd, comprimento_metros, geom
      )
      SELECT
        'AUTO-EXT-' || n.id || '-PORTARIA' AS id,
        $1,
        n.id AS origem_id,
        p.id AS destino_id,
        'Acesso Externo ' || COALESCE(n.rotulo, n.id) || ' <-> ' || p.id AS nome,
        n.bloco,
        n.pavimento,
        false,
        true,
        (n.acessivel_pcd AND p.acessivel_pcd) AS permite_pcd,
        GREATEST(ROUND(ST_Distance(n.geom::geography, p.geom::geography)::numeric, 2), 0.10) AS comprimento_metros,
        ST_MakeLine(n.geom, p.geom) AS geom
      FROM nos_externos_orfaos n
      JOIN portaria_polo p ON p.pavimento = n.pavimento
      WHERE n.id <> p.id
      ON CONFLICT (polo, id) DO NOTHING;
    `,
      [polo, noPortariaPrincipal || null]
    );
    totalArestas += resSnapExterno.rowCount || 0;

    // 3. Ingerir Polígonos de Blocos / Salas
    let totalAreas = 0;
    for (const arquivo of CAMADAS_AREAS) {
      const features = lerFeaturesSeExistir(camadasDir, arquivo);
      for (const f of features) {
        const p = f.properties || {};
        const id = p.id || f.id;
        const acessivelPcd = Boolean(p.acessivel_pcd ?? true);
        const noReferenciaId = p.porta_id || p.no_referencia_id || null;

        await client.query(
          `
          INSERT INTO campus_areas_salas (
            id, polo, no_referencia_id, nome, rotulo, tipo, bloco,
            pavimento, andares, acessivel_pcd, geom
          )
          VALUES (
            $1, $2, $3, $4, $5, $6, $7,
            $8, $9, $10, ST_SetSRID(ST_GeomFromGeoJSON($11), 4326)
          );
        `,
          [
            id,
            polo,
            noReferenciaId,
            p.nome || id,
            p.rotulo || p.nome || id,
            p.tipo || 'bloco_edificacao',
            p.bloco || null,
            Number(p.pavimento ?? 0),
            Number(p.andares ?? 1),
            acessivelPcd,
            JSON.stringify(f.geometry),
          ]
        );
        totalAreas += 1;
      }
    }

    await client.query('COMMIT;');
    return { polo, totalNos, totalArestas, totalAreas };
  } catch (err) {
    await client.query('ROLLBACK;');
    throw err;
  }
}

async function runCli() {
  const cliArgs = parseCliPolo();
  const config = resolverConfigPolo(cliArgs.polo, cliArgs);
  const client = new Client({ connectionString: CONNECTION_STRING });

  await client.connect();
  console.info(`🔌 Conectado ao PostGIS (polo=${config.slug})...`);

  try {
    const resumo = await ingerirPolo(client, config);
    console.info(
      `✅ Transação concluída [${resumo.polo}]! Inseridos: ${resumo.totalNos} nós, ${resumo.totalArestas} arestas e ${resumo.totalAreas} áreas.`
    );
  } catch (err) {
    console.error('❌ Erro na ingestão. ROLLBACK executado (base preservada):', err.message);
    process.exit(1);
  } finally {
    await client.end();
  }
}

if (import.meta.main) {
  runCli();
}
