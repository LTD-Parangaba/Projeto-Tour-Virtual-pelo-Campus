import fs from 'fs';
import path from 'path';
import pg from 'pg';
import { parseCliPolo, resolverConfigPolo } from '../polos.js';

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
      LEFT JOIN campus_nos n_dest ON n_dest.id = a.destino_id AND n_dest.polo = a.polo
      WHERE a.polo = $1 AND a.id NOT LIKE 'AUTO-%'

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
      LEFT JOIN campus_nos n_orig ON n_orig.id = a.origem_id AND n_orig.polo = a.polo
      WHERE a.polo = $1 AND a.bidirecional = true AND a.id NOT LIKE 'AUTO-%'
    ) raw_edges
    ORDER BY pavimento, origem, destino, metros ASC
  ) g
`;

async function exportarGeojsonPorPavimento(client, config, pavimento) {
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
          'camada', CASE WHEN no_referencia_id IS NOT NULL THEN 'areas_salas' ELSE 'estruturas' END,
          'bloco', bloco,
          'pavimento', $1::int,
          'tipo', CASE WHEN no_referencia_id IS NOT NULL THEN tipo ELSE 'bloco' END,
          'subtipo', tipo,
          'andares', andares,
          'acessivel_pcd', acessivel_pcd,
          'porta_id', no_referencia_id
        )
      ) AS feature
      FROM campus_areas_salas
      WHERE polo = $2 AND (pavimento = $1 OR (pavimento = 0 AND andares > $1))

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
          'tipo_passagem', tipo_passagem
        )
      ) AS feature
      FROM campus_arestas
      WHERE polo = $2 AND pavimento = $1 AND id NOT LIKE 'AUTO-%' AND transicao_andar = false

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
      WHERE polo = $2 AND pavimento = $1
    ) f;
  `,
    [pavimento, config.slug]
  );

  const geojsonPath = path.join(
    config.outputDir,
    config.arquivosSaida.geojsonPorPavimento(pavimento)
  );
  fs.writeFileSync(geojsonPath, JSON.stringify(resGeo.rows[0].geojson, null, 2));
  console.info(`🗺️  GeoJSON (${config.slug} p${pavimento}) gerado em: ${geojsonPath}`);
  return geojsonPath;
}

/**
 * Exporta todos os artefatos offline (GeoJSONs por andar, grafos JSON e rótulos visuais)
 * pertencentes a um único polo no PostGIS.
 *
 * @param {object} client Cliente PostgreSQL conectado (pg.Client)
 * @param {object} config Configuração do polo obtida via `resolverConfigPolo`
 * @returns {Promise<{ polo: string, pavimentos: Array<number>, arquivos: Array<string> }>} Arquivos gerados
 */
export async function exportarPolo(client, config) {
  const { slug: polo, camadasDir, outputDir, arquivosSaida } = config;

  const resPavimentos = await client.query(
    'SELECT DISTINCT pavimento FROM campus_nos WHERE polo = $1 ORDER BY pavimento ASC;',
    [polo]
  );

  if (resPavimentos.rows.length === 0) {
    throw new Error(`Nenhum nó encontrado no PostGIS para o polo "${polo}". Execute ingest antes.`);
  }

  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }

  const arquivos = [];
  const pavimentos = resPavimentos.rows.map((r) => r.pavimento);

  // 1. Exportar GeoJSONs de todos os pavimentos populados deste polo
  for (const pav of pavimentos) {
    const geoPath = await exportarGeojsonPorPavimento(client, config, pav);
    arquivos.push(geoPath);
  }

  // 2. Exportar Grafo Completo Multi-Andar e derivar Grafo P0 em memória
  const resGrafoCompleto = await client.query(
    `${QUERY_GRAFO_BASE} ORDER BY pavimento, origem, destino, metros ASC;`,
    [polo]
  );
  const grafoP0Rows = resGrafoCompleto.rows.filter((r) => r.pavimento === 0);
  const grafoP0Path = path.join(outputDir, arquivosSaida.grafoP0);
  fs.writeFileSync(grafoP0Path, JSON.stringify(grafoP0Rows, null, 2));
  console.info(`🧠 Grafo P0 (${polo}) gerado em: ${grafoP0Path}`);
  arquivos.push(grafoP0Path);

  const grafoCompletoPath = path.join(outputDir, arquivosSaida.grafoCompleto);
  fs.writeFileSync(grafoCompletoPath, JSON.stringify(resGrafoCompleto.rows, null, 2));
  console.info(`🌐 Grafo Multi-Andar (${polo}) gerado em: ${grafoCompletoPath}`);
  arquivos.push(grafoCompletoPath);

  // 3. Exportar camada visual dedicada de Rótulos dos Blocos (09_rotulos_blocos.geojson)
  const rotulosOrigemPath = path.join(camadasDir, '09_rotulos_blocos.geojson');
  if (fs.existsSync(rotulosOrigemPath)) {
    const rotulosDestinoPath = path.join(outputDir, arquivosSaida.rotulosBlocos);
    const rotulosJson = JSON.parse(fs.readFileSync(rotulosOrigemPath, 'utf8'));
    fs.writeFileSync(rotulosDestinoPath, JSON.stringify(rotulosJson, null, 2));
    console.info(`🏷️  Rótulos de Blocos (${polo}) exportados em: ${rotulosDestinoPath}`);
    arquivos.push(rotulosDestinoPath);
  }

  return { polo, pavimentos, arquivos };
}

async function runCli() {
  const cliArgs = parseCliPolo();
  const config = resolverConfigPolo(cliArgs.polo, cliArgs);
  const client = new Client({ connectionString: CONNECTION_STRING });

  await client.connect();
  console.info(`🔌 Conectado ao PostGIS para exportação (polo=${config.slug})...`);

  try {
    await exportarPolo(client, config);
    console.info(`🎉 Exportação do polo "${config.slug}" concluída com sucesso!`);
  } catch (err) {
    console.error('❌ Erro na exportação:', err.message);
    process.exit(1);
  } finally {
    await client.end();
  }
}

if (import.meta.main) {
  runCli();
}
