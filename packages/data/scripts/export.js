import fs from 'fs';
import path from 'path';
import pg from 'pg';

const { Client } = pg;

const CONNECTION_STRING =
  process.env.DATABASE_URL ||
  'postgresql://ltd_admin:ltd_parangaba_dev@localhost:5432/ltd_tour_campus';

const QUERY_GRAFO_BASE = `
  SELECT
    origem,
    destino,
    metros,
    metros AS distancia,
    pcd,
    pcd AS acessivel,
    pavimento,
    transicao_andar,
    instrucao
  FROM (
    SELECT DISTINCT ON (pavimento, origem, destino)
      origem,
      destino,
      metros,
      pcd,
      pavimento,
      transicao_andar,
      instrucao
    FROM (
      SELECT
        a.origem_id AS origem,
        a.destino_id AS destino,
        ROUND(a.comprimento_metros, 2)::float AS metros,
        a.permite_pcd AS pcd,
        a.pavimento,
        a.transicao_andar,
        COALESCE(a.nome, 'Siga pelo corredor em direção a ' || COALESCE(n_dest.rotulo, n_dest.nome, a.destino_id)) AS instrucao
      FROM campus_arestas a
      LEFT JOIN campus_nos n_dest ON n_dest.id = a.destino_id

      UNION ALL

      SELECT
        a.destino_id AS origem,
        a.origem_id AS destino,
        ROUND(a.comprimento_metros, 2)::float AS metros,
        a.permite_pcd AS pcd,
        a.pavimento,
        a.transicao_andar,
        'Retorne pelo corredor em direção a ' || COALESCE(n_orig.rotulo, n_orig.nome, a.origem_id) AS instrucao
      FROM campus_arestas a
      LEFT JOIN campus_nos n_orig ON n_orig.id = a.origem_id
      WHERE a.bidirecional = true
    ) raw_edges
    ORDER BY pavimento, origem, destino, metros ASC
  ) g
`;

async function exportarGeojsonPorPavimento(client, outputDir, pavimento) {
  const resGeo = await client.query(
    `
    SELECT json_build_object(
      'type', 'FeatureCollection',
      'features', COALESCE(json_agg(f.feature), '[]'::json)
    ) AS geojson
    FROM (
      -- Polígonos de Salas e Blocos (RFC 7946 WGS84 sem bloco crs obsoleto)
      SELECT json_build_object(
        'type', 'Feature',
        'id', id,
        'geometry', ST_AsGeoJSON(geom, 6, 0)::json,
        'properties', json_build_object(
          'id', id,
          'nome', nome,
          'rotulo', rotulo,
          'camada', 'estruturas',
          'bloco', bloco,
          'pavimento', $1::int,
          'tipo', 'bloco',
          'subtipo', tipo,
          'andares', andares,
          'acessivel_pcd', true,
          'porta_id', no_referencia_id
        )
      ) AS feature
      FROM campus_areas_salas
      WHERE pavimento = $1 OR andares > $1

      UNION ALL

      -- Linhas de Corredores (Centerlines p/ renderização visual)
      SELECT json_build_object(
        'type', 'Feature',
        'id', id,
        'geometry', ST_AsGeoJSON(geom, 6, 0)::json,
        'properties', json_build_object(
          'id', id,
          'nome', nome,
          'camada', 'corredores',
          'origem_id', origem_id,
          'destino_id', destino_id,
          'source', origem_id,
          'target', destino_id,
          'bloco', bloco,
          'pavimento', pavimento,
          'tipo', 'corredor',
          'acessivel_pcd', permite_pcd,
          'weight', ROUND(comprimento_metros, 2)::float,
          'comprimento_metros', ROUND(comprimento_metros, 2)::float,
          'tipo_passagem', CASE WHEN id = 'PAR-CORR-RAMAL-ESTACIONAMENTO' THEN 'sob_edificacao' ELSE NULL END
        )
      ) AS feature
      FROM campus_arestas
      WHERE pavimento = $1 AND id NOT LIKE 'AUTO-%'

      UNION ALL

      -- Pontos de Nós (Portas, Entradas, Bifurcações e Eixos Verticais)
      SELECT json_build_object(
        'type', 'Feature',
        'id', id,
        'geometry', ST_AsGeoJSON(geom, 6, 0)::json,
        'properties', json_build_object(
          'id', id,
          'nome', nome,
          'rotulo', rotulo,
          'slug_qrcode', slug_qrcode,
          'camada', CASE
            WHEN tipo IN ('qrcode', 'intersecao', 'escada', 'rampa_elevador', 'rampa', 'passagem_inferior') THEN 'entradas'
            ELSE 'rotulos_salas'
          END,
          'tipo', tipo,
          'bloco', bloco,
          'pavimento', $1::int,
          'acessivel_pcd', acessivel_pcd
        )
      ) AS feature
      FROM campus_nos
      WHERE pavimento = $1 OR tipo IN ('escada', 'rampa_elevador')
    ) f;
  `,
    [pavimento]
  );

  const geojsonPath = path.join(outputDir, `campus_parangaba_p${pavimento}.geojson`);
  fs.writeFileSync(geojsonPath, JSON.stringify(resGeo.rows[0].geojson, null, 2));
  console.info(`🗺️  GeoJSON (Pavimento ${pavimento}) gerado em: ${geojsonPath}`);
}

async function run() {
  const client = new Client({ connectionString: CONNECTION_STRING });
  await client.connect();
  console.info('🔌 Conectado ao PostGIS para exportação...');

  const outputDir = path.resolve(import.meta.dir, '../../../apps/web/public/data');
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }

  try {
    // 1. Exportar GeoJSON do Térreo (p0) e demais pavimentos populados
    const resPavimentos = await client.query(
      'SELECT DISTINCT pavimento FROM campus_nos ORDER BY pavimento ASC;'
    );
    const pavimentos =
      resPavimentos.rows.length > 0 ? resPavimentos.rows.map((r) => r.pavimento) : [0];

    for (const pav of pavimentos) {
      await exportarGeojsonPorPavimento(client, outputDir, pav);
    }

    // 2. Exportar Grafo do Térreo (p0) com tipos numéricos e bidirecionalidade
    const resGrafoP0 = await client.query(
      `${QUERY_GRAFO_BASE} WHERE pavimento = 0 ORDER BY origem, destino, metros ASC;`
    );
    const grafoP0Path = path.join(outputDir, 'grafo_parangaba_p0.json');
    fs.writeFileSync(grafoP0Path, JSON.stringify(resGrafoP0.rows, null, 2));
    console.info(`🧠 Grafo P0 gerado em: ${grafoP0Path}`);

    // 3. Exportar Grafo Completo Multi-Andar (Para navegação entre pavimentos)
    const resGrafoCompleto = await client.query(
      `${QUERY_GRAFO_BASE} ORDER BY pavimento, origem, destino, metros ASC;`
    );
    const grafoCompletoPath = path.join(outputDir, 'grafo_parangaba_completo.json');
    fs.writeFileSync(grafoCompletoPath, JSON.stringify(resGrafoCompleto.rows, null, 2));
    console.info(`🌐 Grafo Multi-Andar unificado gerado em: ${grafoCompletoPath}`);

    console.info('🎉 Exportação concluída com sucesso!');
  } finally {
    await client.end();
  }
}

run().catch((err) => {
  console.error('❌ Erro na exportação:', err.message);
  process.exit(1);
});
