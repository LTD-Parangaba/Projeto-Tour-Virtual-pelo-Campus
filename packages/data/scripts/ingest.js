import fs from 'fs';
import path from 'path';
import pg from 'pg';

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

const CAMADAS_AREAS = ['00_base_campus.geojson', '01_estruturas_blocos.geojson'];

const NOS_TRANSICAO_VERTICAL = new Set([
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
]);

// Mapa defensivo de retrocompatibilidade para nós substituídos entre versões das camadas
const ALIAS_NOS_LEGADOS = Object.freeze({
  'PAR-T-S102': 'PAR-T-PILAR-F',
});

function normalizarIdNo(id) {
  return ALIAS_NOS_LEGADOS[id] || id;
}

function lerFeaturesSeExistir(dir, nomeArquivo) {
  const caminho = path.join(dir, nomeArquivo);
  if (!fs.existsSync(caminho)) {
    return [];
  }
  const conteudo = JSON.parse(fs.readFileSync(caminho, 'utf8'));
  return conteudo.features || [];
}

async function run() {
  const client = new Client({ connectionString: CONNECTION_STRING });
  await client.connect();
  console.info('🔌 Conectado ao PostGIS (localhost:5432)...');

  const dir = path.resolve(import.meta.dir, '../camadas-geolibre');

  // Gap 4 (Segurança ACID): Transação atômica com ROLLBACK automático em caso de erro
  await client.query('BEGIN;');

  try {
    await client.query('TRUNCATE campus_arestas, campus_areas_salas, campus_nos CASCADE;');

    // 1. Ingerir todas as camadas de Nós (Pontos)
    let totalNos = 0;
    for (const arquivo of CAMADAS_NOS) {
      const features = lerFeaturesSeExistir(dir, arquivo);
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
            $1, 'parangaba', $2, $3, $4, $5, $6, $7, $8,
            ST_SetSRID(ST_GeomFromGeoJSON($9), 4326)
          )
          ON CONFLICT (id) DO UPDATE SET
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
      const features = lerFeaturesSeExistir(dir, arquivo);
      for (const f of features) {
        const p = f.properties || {};
        const id = p.id || f.id;
        // Normalização de contrato (Yuri GeoLibre usa source/target; banco usa origem_id/destino_id)
        const origemId = normalizarIdNo(p.origem_id || p.source);
        const destinoId = normalizarIdNo(p.destino_id || p.target);
        const pavimento = Number(p.pavimento ?? 0);
        const transicaoAndar = Boolean(
          p.transicao_andar ??
          (pavimento > 0 &&
            (NOS_TRANSICAO_VERTICAL.has(origemId) || NOS_TRANSICAO_VERTICAL.has(destinoId)))
        );
        const permitePcd = Boolean(p.permite_pcd ?? p.acessivel_pcd ?? true);
        const pesoManual = p.weight ? Number(p.weight) : null;

        await client.query(
          `
          INSERT INTO campus_arestas (
            id, origem_id, destino_id, nome, bloco, pavimento,
            transicao_andar, bidirecional, permite_pcd, comprimento_metros, geom
          )
          VALUES (
            $1, $2, $3, $4, $5, $6,
            $7, true, $8,
            GREATEST(
              COALESCE($9::numeric, ROUND(ST_Length(ST_SetSRID(ST_GeomFromGeoJSON($10), 4326)::geography)::numeric, 2)),
              CASE WHEN $7 = true THEN 4.00 ELSE 0.10 END
            ),
            ST_SetSRID(ST_GeomFromGeoJSON($10), 4326)
          );
        `,
          [
            id,
            origemId,
            destinoId,
            p.nome || null,
            p.bloco || null,
            pavimento,
            transicaoAndar,
            permitePcd,
            pesoManual,
            JSON.stringify(f.geometry),
          ]
        );
        totalArestas += 1;
      }
    }

    // 2.1 Conexão por Vértice Compartilhado (Regras 1 e 2 do GeoLibre):
    // Conecta passagens em desnível (ex: Passagem sob o Bloco H via pilotis) que compartilham
    // vértice exato [lon, lat] com outro corredor, sem cruzar linhas em desnível.
    const resVerticeCompartilhado = await client.query(`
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
        JOIN campus_nos n ON n.id = a.destino_id
        WHERE NOT EXISTS (
          SELECT 1 FROM campus_arestas e2
          WHERE e2.id <> a.id AND (e2.origem_id = a.destino_id OR e2.destino_id = a.destino_id)
        )
        AND NOT EXISTS (
          SELECT 1 FROM campus_arestas e3
          WHERE e3.id <> a.id AND (e3.origem_id = a.origem_id OR e3.destino_id = a.origem_id)
        )
      )
      INSERT INTO campus_arestas (
        id, origem_id, destino_id, nome, bloco, pavimento,
        transicao_andar, bidirecional, permite_pcd, comprimento_metros, geom
      )
      SELECT DISTINCT ON (s.no_id, alvo.origem_id)
        'AUTO-VERTICE-' || s.no_id || '-' || alvo.origem_id AS id,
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
        ON alvo.id <> s.aresta_id
        AND alvo.pavimento = s.pavimento
        AND ST_Intersects(ST_Points(s.geom), ST_Points(alvo.geom))
      JOIN campus_nos no_alvo ON no_alvo.id = alvo.origem_id
      WHERE s.no_id <> alvo.origem_id
      ON CONFLICT (id) DO NOTHING;
    `);
    totalArestas += resVerticeCompartilhado.rowCount || 0;

    // 2.2 Auto-ancoragem topológica via PostGIS: conecta nós de interseção/QR Code/Rampas sobre vértices de corredores
    const resSnap = await client.query(`
      WITH nos_orfaos AS (
        SELECT n.id, n.rotulo, n.bloco, n.pavimento, n.acessivel_pcd, n.geom
        FROM campus_nos n
        WHERE NOT EXISTS (
          SELECT 1 FROM campus_arestas e WHERE e.origem_id = n.id OR e.destino_id = n.id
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
          ON a.pavimento = n.pavimento
          AND ST_DWithin(n.geom::geography, a.geom::geography, 1.0)
        JOIN campus_nos no_orig ON no_orig.id = a.origem_id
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
          ON a.pavimento = n.pavimento
          AND ST_DWithin(n.geom::geography, a.geom::geography, 1.0)
        JOIN campus_nos no_dest ON no_dest.id = a.destino_id
        WHERE n.id <> a.destino_id
      )
      INSERT INTO campus_arestas (
        id, origem_id, destino_id, nome, bloco, pavimento,
        transicao_andar, bidirecional, permite_pcd, comprimento_metros, geom
      )
      SELECT
        id, origem_id, destino_id, nome, bloco, pavimento,
        false, true, permite_pcd, metros, geom
      FROM conexoes_snap
      ON CONFLICT (id) DO NOTHING;
    `);
    totalArestas += resSnap.rowCount || 0;

    // 2.3 Ancoragem de acessos externos (Estacionamentos 1 e 2) ao acesso principal do campus
    const resSnapExterno = await client.query(`
      WITH nos_externos_orfaos AS (
        SELECT n.id, n.rotulo, n.bloco, n.pavimento, n.acessivel_pcd, n.geom
        FROM campus_nos n
        WHERE NOT EXISTS (
          SELECT 1 FROM campus_arestas e WHERE e.origem_id = n.id OR e.destino_id = n.id
        )
      )
      INSERT INTO campus_arestas (
        id, origem_id, destino_id, nome, bloco, pavimento,
        transicao_andar, bidirecional, permite_pcd, comprimento_metros, geom
      )
      SELECT
        'AUTO-EXT-' || n.id || '-PORTARIA' AS id,
        n.id AS origem_id,
        p.id AS destino_id,
        'Acesso Externo ' || COALESCE(n.rotulo, n.id) || ' <-> ' || COALESCE(p.rotulo, p.id) AS nome,
        n.bloco,
        n.pavimento,
        false,
        true,
        (n.acessivel_pcd AND p.acessivel_pcd) AS permite_pcd,
        GREATEST(ROUND(ST_Distance(n.geom::geography, p.geom::geography)::numeric, 2), 0.10) AS comprimento_metros,
        ST_MakeLine(n.geom, p.geom) AS geom
      FROM nos_externos_orfaos n
      JOIN campus_nos p ON p.id = 'PAR-T-PORTARIA' AND p.pavimento = n.pavimento
      WHERE n.id <> p.id
      ON CONFLICT (id) DO NOTHING;
    `);
    totalArestas += resSnapExterno.rowCount || 0;

    // 3. Ingerir Polígonos de Blocos / Salas
    let totalAreas = 0;
    for (const arquivo of CAMADAS_AREAS) {
      const features = lerFeaturesSeExistir(dir, arquivo);
      for (const f of features) {
        const p = f.properties || {};
        const id = p.id || f.id;
        await client.query(
          `
          INSERT INTO campus_areas_salas (id, nome, rotulo, tipo, bloco, pavimento, andares, geom)
          VALUES (
            $1, $2, $3, $4, $5, $6, $7,
            ST_SetSRID(ST_GeomFromGeoJSON($8), 4326)
          );
        `,
          [
            id,
            p.nome || id,
            p.rotulo || p.nome || id,
            p.tipo || 'bloco_edificacao',
            p.bloco || null,
            Number(p.pavimento ?? 0),
            Number(p.andares ?? 1),
            JSON.stringify(f.geometry),
          ]
        );
        totalAreas += 1;
      }
    }

    await client.query('COMMIT;');
    console.info(
      `✅ Transação concluída! Inseridos: ${totalNos} nós, ${totalArestas} arestas e ${totalAreas} áreas.`
    );
  } catch (err) {
    await client.query('ROLLBACK;');
    console.error('❌ Erro na ingestão. ROLLBACK executado (base preservada):', err.message);
    process.exit(1);
  } finally {
    await client.end();
  }
}

run();
